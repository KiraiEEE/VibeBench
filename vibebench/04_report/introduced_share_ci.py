"""95% confidence intervals for the precision-adjusted share of pull requests
that introduce a violation (paper Table "present vs introduced", abstract range).

    adjusted share = (flagged PRs / analysable PRs) x detector precision

Two sources of uncertainty are combined by Monte Carlo:
  * the flag rate: bootstrap over REPOSITORIES (pull requests in one repository
    are not independent; the GEE model clusters the same way);
  * the precision: Jeffreys posterior Beta(TP + 0.5, n - TP + 0.5) of the
    labelled flags, except where every flag was labelled (census), where the
    precision is a fixed number.

The precision figures are the ones in the paper's validation table, which come
from labels/score_java_labels.py and labels/score_py2_labels.py.

Run:  python vibebench/04_report/introduced_share_ci.py
Log:  logs_archive/introduced_share_ci.txt
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import config as C  # noqa: E402

REPS = 10_000
SEED = 20261216

# (language, row label, column, reason filter, TP, n labelled, census?)
ROWS = [
    ("java", "OCP", "ocp_risk", None, 33, 100, False),
    ("java", "LSP (refused bequest)", "lsp_risk", "refused_bequest", 64, 64, False),
    ("java", "ISP", "isp_risk", None, 67, 200, False),
    ("java", "DIP", "dip_risk", None, 174, 195, True),
    ("py", "SRP (created classes)", "srp_risk_authored", None, 11, 100, False),
    ("py", "OCP", "ocp_risk", None, 39, 100, False),
    ("py", "LSP (refused bequest)", "lsp_risk", "refused_bequest", 6, 7, False),
    ("py", "LSP (five signals)", "lsp_risk", None, 51, 100, False),
    ("py", "ISP", "isp_risk", None, 34, 80, True),
    ("py", "DIP", "dip_risk", None, 100, 100, False),
]
FILES = {"java": C.CORPUS_DIR / "java_pr_results.parquet",
         "py": C.CORPUS_DIR / "py_pr_results.parquet"}


def flag_column(pr: pd.DataFrame, col: str, reason: str | None) -> np.ndarray:
    f = pr[col].fillna(False).astype(bool)
    if reason:
        f &= pr.lsp_risk_reasons.fillna("").str.contains(reason)
    return f.to_numpy()


def main() -> None:
    rng = np.random.default_rng(SEED)
    out = []
    for lang in ("java", "py"):
        pr = pd.read_parquet(FILES[lang])
        pr = pr[pr.status == "ok"].reset_index(drop=True)
        repos = pr.full_name.to_numpy()
        codes, uniq = pd.factorize(repos)
        n_repo = len(uniq)
        # one shared set of repository resamples per language, so the rows of a
        # language are bootstrapped on the same draws
        draws = rng.integers(0, n_repo, size=(REPS, n_repo))
        counts = np.stack([np.bincount(d, minlength=n_repo) for d in draws])  # REPS x n_repo
        prs_per_repo = np.bincount(codes, minlength=n_repo)
        n_boot = counts @ prs_per_repo
        for lg, label, col, reason, tp, n, census in ROWS:
            if lg != lang:
                continue
            flag = flag_column(pr, col, reason)
            k, N = int(flag.sum()), len(pr)
            flags_per_repo = np.bincount(codes, weights=flag, minlength=n_repo)
            rate_boot = (counts @ flags_per_repo) / n_boot
            if census:
                prec_boot = np.full(REPS, tp / n)
            else:
                prec_boot = rng.beta(tp + 0.5, n - tp + 0.5, size=REPS)
            share = 100 * k / N * tp / n
            lo, hi = np.percentile(100 * rate_boot * prec_boot, [2.5, 97.5])
            out.append((lang, label, k, N, tp, n, census, share, lo, hi))

    lines = [f"Precision-adjusted share of PRs introducing a violation, 95% CI "
             f"({REPS:,} draws, repository bootstrap x Jeffreys precision, seed {SEED})", ""]
    lines.append(f"{'lang':5} {'principle':24} {'flagged':>9} {'precision':>12} "
                 f"{'share %':>8} {'95% CI %':>14}")
    for lang, label, k, N, tp, n, census, share, lo, hi in out:
        prec = f"{tp}/{n}" + (" c" if census else "")
        lines.append(f"{lang:5} {label:24} {k:>4}/{N:<5} {prec:>12} {share:>8.2f} "
                     f"{lo:>6.3f}-{hi:<6.3f}")
    lines += ["", "c = census: every flag was labelled, so the precision is not sampled."]
    text = "\n".join(lines)
    print(text)
    log = Path(__file__).resolve().parents[2] / "logs_archive" / "introduced_share_ci.txt"
    log.write_text(text + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
