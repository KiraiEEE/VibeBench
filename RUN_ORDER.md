# Run order

Run every script from the repository root, as `python vibebench/<stage>/<script>.py`. You need
Python 3.11 with `pandas`, `pyarrow` and `statsmodels`, plus `git` and a JDK on the path. The pure
modules have no separate test suite: they check themselves when run as scripts.

## Java

```
python vibebench/01_curate/curate.py --lang java
python vibebench/02_clone/clone_and_extract.py --lang java --workers 8
mvn -o package -f vibebench/03_principles/java_sidecar/pom.xml
python vibebench/03_principles/java_lang/detectors.py      # self-check
python vibebench/03_principles/java_lang/run_java.py --workers 6
#   thresholds calibrated from printed percentiles, then the parquets are
#   DELETED and the pass re-run, so no flag predates its threshold
python vibebench/04_report/report_java.py
python vibebench/06_model/fit_mixed_model.py
python vibebench/labels/make_java_labeling_sample.py --principle X --n-per-stratum 100 --seed N
python vibebench/labels/extract_java_label_batches.py --principle X --file <sample.csv> --only-missing
python vibebench/07_verify/audit_label_batches.py          # GATE, must be 0 FAIL before judging
python vibebench/labels/score_labels.py --file <sample.csv> --pred-col <col> --label-col llm_X_risk
python vibebench/labels/score_java_labels.py               # THE source for Java precision/recall
python vibebench/05_crosscheck/run_crosscheck_java.py --sample 150 --workers 6
python vibebench/05_crosscheck/compare_ocp_designite.py    # OCP vs Designite, needs the tree cache
python vibebench/07_verify/verify_v2_java.py
python vibebench/07_verify/verify_thesis_numbers.py        # thesis text vs the data
```

## Python

```
python vibebench/01_curate/curate.py --lang py
python vibebench/02_clone/clone_and_extract.py --lang py
python vibebench/03_principles/py_lang/run_python.py --calibrate
python vibebench/03_principles/py_lang/propose_py_thresholds.py   # then DELETE calibration parquets
bash vibebench/run_py2_finish.sh          # repository-disjoint shards, merge, report, model
python vibebench/labels/make_py2_labeling_sample.py --principle X
python vibebench/labels/extract_py2_label_batches.py --principle X
python vibebench/07_verify/audit_label_batches.py --lang py2      # GATE
python vibebench/labels/score_py2_labels.py --principle X
python vibebench/04_report/py2_cross_language.py
```

`run_python.py` is limited to about one core per process, so the last step of the Python run starts
several processes, each on its own set of repositories.
