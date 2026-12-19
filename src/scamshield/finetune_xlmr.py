"""MR-04: XLM-RoBERTa fine-tune for Google Colab (GPU). lr 2e-5, batch 16, max_len 128, 3 epochs.
Colab: !pip install transformers datasets accelerate ; then !python -m src.scamshield.finetune_xlmr --seed 0
NOT RUN in this repo yet (needs GPU and your data)."""
import argparse

import pandas as pd


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data/processed/messages.csv")
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--out", default="models/xlmr")
    a = ap.parse_args()
    import torch
    from datasets import Dataset
    from transformers import AutoModelForSequenceClassification, AutoTokenizer, Trainer, TrainingArguments, set_seed
    from .normalizer import normalize
    set_seed(a.seed)
    df = pd.read_csv(a.data, dtype=str).fillna("")
    tok = AutoTokenizer.from_pretrained("xlm-roberta-base")
    def ds(d):
        d = d.assign(text=d.text.map(normalize), label=(d.label == "scam").astype(int))[["text", "label"]]
        return Dataset.from_pandas(d, preserve_index=False).map(lambda b: tok(b["text"], truncation=True, max_length=128, padding="max_length"), batched=True)
    model = AutoModelForSequenceClassification.from_pretrained("xlm-roberta-base", num_labels=2,
                                                               id2label={0: "legit", 1: "scam"}, label2id={"legit": 0, "scam": 1})
    args = TrainingArguments(a.out, learning_rate=2e-5, per_device_train_batch_size=16, num_train_epochs=3, seed=a.seed,
                             eval_strategy="epoch", save_strategy="no", report_to=[])
    val = df[df.split == "val"]
    trainer = Trainer(model=model, args=args, train_dataset=ds(df[df.split == "train"]), eval_dataset=ds(val))
    trainer.train()
    model.save_pretrained(a.out); tok.save_pretrained(a.out)  # never evaluate on split == test here
    # validation probabilities: used to tune the hybrid weights and thresholds (MR-05)
    import numpy as np
    from sklearn.metrics import f1_score
    logits = trainer.predict(ds(val)).predictions
    p = torch.softmax(torch.tensor(logits), dim=-1)[:, 1].numpy()
    y = (val.label == "scam").astype(int).values
    pd.DataFrame({"id": val.id.values, "p_scam": p, "y": y}).to_csv(f"{a.out}/val_probs.csv", index=False)
    print(f"seed {a.seed}: validation F1 = {f1_score(y, p >= .5):.3f}")


if __name__ == "__main__":
    main()
