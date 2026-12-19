"""Sensitivity check for Python OCP: pull requests flagged only because they added branches to a
dispatch chain that is still below the threshold (no flagged chain in the after tree).

Counts them and refits the model of 06_model/fit_mixed_model.py without them. Quoted in the paper's
Threats to Validity. Run:  python vibebench/04_report/ocp_widening_sensitivity.py
"""
import pandas as pd, numpy as np, warnings; warnings.filterwarnings('ignore')
import statsmodels.api as sm, statsmodels.formula.api as smf
from pathlib import Path
D=str(Path(__file__).resolve().parents[1]/'corpus')+'/'
pr=pd.read_parquet(D+'py_pr_results.parquet'); pr=pr[pr.status=='ok'].copy()
g=pd.read_parquet(D+'gold_set.parquet')[['pr_id','created_at']]; pr=pr.merge(g,on='pr_id',how='left'); assert len(pr)==4946
t=pd.to_datetime(pr.created_at,utc=True); pr['months']=(t-t.min()).dt.days/30.44
pr['lf']=np.log1p(pr.n_touched_files.astype(float))
e=pd.read_parquet(D+'ocp_results.parquet'); sm_ids=set(e[e.smell.fillna(False).astype(bool)].pr_id)
y=pr.ocp_risk.fillna(False).astype(bool); bad=y&~pr.pr_id.isin(sm_ids)
print('flagged with no chain at threshold:',int(bad.sum()),pr[bad].agent.value_counts().to_dict(),'| all flags',pr[y].agent.value_counts().to_dict())
for name,yy in (('published',y),('without those',y&~bad)):
    d=pr.assign(y=yy.astype(int)).sort_values('full_name')
    m=smf.gee("y ~ C(agent, Treatment('Copilot')) + lf + months",groups='full_name',data=d,family=sm.families.Binomial(),cov_struct=sm.cov_struct.Exchangeable()).fit()
    for k in m.params.index:
        if 'agent' in k:
            lo,hi=m.conf_int().loc[k]; print(f"{name:14} n={yy.sum()} {k[-14:]:15} OR {np.exp(m.params[k]):.2f} ({np.exp(lo):.2f}-{np.exp(hi):.2f}) p={m.pvalues[k]:.5f}")
print(f'precision-adjusted share (precision 0.39): {y.sum()*.39/len(pr)*100:.2f}% published, {(y&~bad).sum()*.39/len(pr)*100:.2f}% without those')
