"""Numbers for the defence deck slide "Agent pull requests are merged into widely used projects".

Reads only the AIDev master tables (all_pull_request / all_repository), column-pruned.
Run from the repo root:  python vibebench/04_report/aidev_showcase.py
"""
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import config as C  # noqa: E402

PROJECTS = ["microsoft/vscode", "oven-sh/bun", "dotnet/runtime", "ClickHouse/ClickHouse",
            "denoland/deno", "cockroachdb/cockroach", "pandas-dev/pandas", "getsentry/sentry",
            "grafana/grafana", "home-assistant/core", "vercel/next.js", "python/cpython",
            "flutter/flutter"]


def main():
    repo = pd.read_parquet(C.DATA_DIR / C.REPO_TABLE, columns=["id", "full_name", "stars"])
    pr = pd.read_parquet(C.DATA_DIR / C.PR_TABLE, columns=["agent", "merged_at", "repo_id", "created_at"])
    pr["merged"] = pr["merged_at"].notna()

    print(f"{C.DATASET_NAME}: {len(pr):,} agent PRs, {int(pr.merged.sum()):,} merged "
          f"({pr.merged.mean() * 100:.1f}%), created {pr.created_at.min()[:10]} to {pr.created_at.max()[:10]}")
    per_agent = pr.groupby("agent").agg(prs=("agent", "size"), merged_pct=("merged", "mean"))
    per_agent["merged_pct"] = (per_agent["merged_pct"] * 100).round(1)
    print(per_agent.sort_values("prs", ascending=False).to_string())

    merged_by_repo = (pr[pr.merged].groupby("repo_id").size().rename("merged").reset_index()
                      .merge(repo, left_on="repo_id", right_on="id"))
    for s in (1_000, 10_000, 50_000):
        print(f"repositories with >= {s:,} stars and >= 1 merged agent PR: {int((merged_by_repo.stars >= s).sum()):,}")

    sel = pr.merge(repo, left_on="repo_id", right_on="id")
    sel = sel[sel.full_name.isin(PROJECTS)]
    tot = sel.groupby("full_name").agg(prs=("agent", "size"), merged=("merged", "sum"), stars=("stars", "first"))
    by_agent = sel[sel.merged].groupby(["full_name", "agent"]).size().unstack(fill_value=0)
    out = tot.join(by_agent).fillna(0).sort_values("merged", ascending=False)
    out["main_agent"] = out[by_agent.columns].idxmax(axis=1).where(out.merged > 0, "-")
    print(out.to_string())


if __name__ == "__main__":
    main()
