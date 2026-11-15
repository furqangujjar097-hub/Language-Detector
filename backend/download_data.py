"""Download the language identification dataset and save it as CSV files."""

from datasets import load_dataset

DATASET_NAME = "papluca/language-identification"


def main():
    print("Downloading dataset, please wait...")
    dataset = load_dataset(DATASET_NAME)

    for split in ["train", "validation", "test"]:
        df = dataset[split].to_pandas()
        df = df.rename(columns={"labels": "language"})
        df = df[["text", "language"]]
        df.to_csv(f"data/{split}.csv", index=False)
        print(f"{split}: {len(df)} rows saved to data/{split}.csv")

    languages = sorted(df["language"].unique())
    print(f"\nLanguages ({len(languages)}): {languages}")


if __name__ == "__main__":
    main()