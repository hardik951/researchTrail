"""ResearchTrail: local app. Run:  python app.py   then open http://127.0.0.1:7860"""
import re, json, numpy as np, torch, joblib
from pathlib import Path
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from groq import Groq
import gradio as gr

D, CHUNK = Path("data"), 20000
papers = [json.loads(l) for l in open(D / "arxiv_clean.jsonl", encoding="utf-8")]
V = np.concatenate([np.load(D / "emb" / f"chunk_{i:03d}.npy") for i in range(-(-len(papers) // CHUNK))]).astype(np.float32)
assert len(V) == len(papers), f"{len(papers)} papers but {len(V)} vectors: re-download data/emb"
print("loaded", len(papers), "papers")

cache = D / "tfidf.joblib"          # built once (a few minutes), then reused
if cache.exists():
    tfidf, X = joblib.load(cache)
else:
    tfidf = TfidfVectorizer(stop_words="english", min_df=3, sublinear_tf=True, dtype=np.float32)
    X = tfidf.fit_transform([p["title"] + ". " + p["abstract"] for p in papers])
    joblib.dump((tfidf, X), cache)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = SentenceTransformer("BAAI/bge-base-en-v1.5", device=device)
if device == "cuda": model.half()
PREFIX = "Represent this sentence for searching relevant passages: "
llm, LLM_MODEL = Groq(), "openai/gpt-oss-120b"     # reads GROQ_API_KEY from the environment

SYSTEM = """You are a research assistant. Answer ONLY from the numbered abstracts provided. Never use outside knowledge.
Rules:
1. Cite every claim as [arXiv:ID] using ids from the list.
2. Output a markdown table with ONE ROW FOR EVERY abstract provided, in the order given, with columns: Paper | Method | Dataset or setting | Claimed result | Matches the question? In the last column write "yes" ONLY if the abstract itself states the condition in the question (for example JPEG compression); then copy the exact words from the abstract that state it, in double quotes, at most 10 words. Write "partly" if the abstract is on the right topic but does not state the condition, and "no" if it is off topic, each with a few words why. Write "not stated" for anything the abstract does not say. Keep every table cell under 15 words.
3. Then a summary of at most 4 sentences. Do not claim a method works under a condition from the question unless an abstract says so. Say plainly when the abstracts do not say. Do not generalize across papers: never write "each paper", "all papers" or "they all" unless every abstract states it. Do not comment on whether the question is satisfied.
4. If no abstract is about the question's topic, reply exactly: Not enough evidence in the retrieved abstracts."""

def vector_rank(q, n=100):
    qv = model.encode([PREFIX + q], normalize_embeddings=True)[0].astype(np.float32)
    return np.argsort(-(V @ qv))[:n]

def keyword_rank(q, n=100):
    return np.argsort(-(X @ tfidf.transform([q]).T).toarray().ravel())[:n]

def hybrid_w(q, k=10, w=0.25, n=100):
    s = {}
    for wt, ranking in ((1.0, vector_rank(q, n)), (w, keyword_rank(q, n))):
        for r, i in enumerate(ranking): s[i] = s.get(i, 0) + wt / (60 + r)
    return [papers[i] for i in sorted(s, key=s.get, reverse=True)[:k]]

def norm(s):
    s = re.sub("[\u2010-\u2015\u2212]", "-", s).replace("\u202f", " ").replace("\u00a0", " ")
    return " ".join(s.lower().split())

def ask_data(question, k=8):
    hits = hybrid_w(question, k, 0.25)
    context = "\n\n".join(f"[arXiv:{h['id']}] ({h['year']}) {h['title']}\n{h['abstract'][:1200]}" for h in hits)
    resp = llm.chat.completions.create(
        model=LLM_MODEL, temperature=0.2, max_completion_tokens=3500,
        messages=[{"role": "system", "content": SYSTEM},
                  {"role": "user", "content": f"Question: {question}\n\nAbstracts:\n{context}"}])
    answer = resp.choices[0].message.content
    cited = set(re.findall(r"\d{4}\.\d{4,5}", answer))
    bad = cited - {h["id"] for h in hits}

    def found_in(text):                  # id of the first retrieved paper that contains the quote
        t = norm(text).strip(" .\u2026")
        return next((h["id"] for h in hits if t in norm(h["abstract"] + " " + h["title"])), None)

    quote_list = [{"text": t, "paper_id": found_in(t)}
                  for t in re.findall(r'["\u201c]([^"\u201d]{8,}?)["\u201d]', answer)]
    return {"retrieved": [{"id": h["id"], "rank": i + 1, "year": h["year"], "title": h["title"],
                           "abstract": h["abstract"]} for i, h in enumerate(hits)],
            "answer": answer, "cited": len(cited), "bad_cited": len(bad), "bad_ids": sorted(bad),
            "quotes": len(quote_list), "bad_quotes": sum(q["paper_id"] is None for q in quote_list),
            "quote_list": quote_list}

def ask(question):                      # text version for the Gradio page
    r = ask_data(question)
    papers_md = "**Retrieved:**\n" + "\n".join(f"- {h['id']} ({h['year']}) {h['title']}" for h in r["retrieved"])
    checks = (f"*Citation check: {r['cited']} ids cited, {r['bad_cited']} not retrieved.  "
              f"Quote check: {r['quotes']} quotes, {r['bad_quotes']} not found in the abstracts.*")
    return f"{papers_md}\n\n{r['answer']}\n\n{checks}"

demo = gr.Interface(
    fn=ask, inputs=gr.Textbox(label="Research question"), outputs=gr.Markdown(), title="ResearchTrail",
    description=f"Searches {len(papers):,} arXiv abstracts (cs.CV, cs.CL, cs.LG, cs.AI, 2018+) and answers from them with citations.")

if __name__ == "__main__":
    demo.launch(share=False)   # local only