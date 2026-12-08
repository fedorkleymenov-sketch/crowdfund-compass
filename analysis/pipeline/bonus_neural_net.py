# Bonus (beyond class): a neural network (multi-layer perceptron) on exactly the same split, inputs and metric as the class models.
import sys, warnings, time, json; warnings.filterwarnings('ignore')
P='/home/claude/package/Group11_Crowdfund_Compass'; sys.path.insert(0,P+'/code')
import numpy as np, pandas as pd, joblib, modeling as M
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
D=M.prepare(pd.read_parquet(P+'/data/processed/features.parquet'))
FM=M.numeric_features(with_norms=False); print('features',len(FM))
def pipe(clf):
    num=[c for c in FM if c not in M.LABELS]
    pre=ColumnTransformer([('num',make_pipeline(SimpleImputer(strategy='median',add_indicator=True),StandardScaler()),num),('cat',OneHotEncoder(handle_unknown='ignore',min_frequency=20),M.LABELS)])
    return make_pipeline(pre,clf)
def with_text(tr,others):
    tr=tr.copy(); others=[o.copy() for o in others]; oof,sc_,vm=M.text_score(tr,others); tr['text_score']=oof
    for o,s in zip(others,sc_): o['text_score']=s
    return tr,others
sc=lambda df,p:{k:round(v,4) for k,v in M.scores(df,p).items()}
P23=D[(D.period=='2023')&D.has_video.notna()]; P24=D[D.period=='2024']; P25=D[D.period=='2025']; P26=D[D.period=='2026H1']
# 1) choose the network on validation only: train 2023, validate 2024 (2025 untouched here)
tr,(va,)=with_text(P23,[P24]); res={}
grid=[((64,),1e-3),((64,),1e-2),((128,64),1e-3),((128,64),1e-2),((64,32),1e-1),((256,128),1e-2)]
for h,a in grid:
    aucs=[]
    for seed in (1,2):
        m=pipe(MLPClassifier(hidden_layer_sizes=h,alpha=a,early_stopping=True,validation_fraction=.15,n_iter_no_change=10,max_iter=300,random_state=seed)).fit(tr[FM],tr.success)
        aucs.append(sc(va,m.predict_proba(va[FM])[:,1])['AUC within category'])
    res[str((h,a))]=round(float(np.mean(aucs)),4); print('val',h,a,res[str((h,a))],flush=True)
lgv=pipe(LogisticRegression(C=0.5,max_iter=2000)).fit(tr[FM],tr.success); print('val logit',sc(va,lgv.predict_proba(va[FM])[:,1]))
best=max(res,key=res.get); h,a=eval(best); print('best',best)
# 2) final: train 2023-24, test once on 2025 and Jan-Jun 2026 (5 seeds averaged = a small ensemble)
TR,(te,te26)=with_text(pd.concat([P23,P24]),[P25,P26])
lg=pipe(LogisticRegression(C=0.5,max_iter=2000)).fit(TR[FM],TR.success)
out={'logit':{'2025':sc(te,lg.predict_proba(te[FM])[:,1]),'2026H1':sc(te26,lg.predict_proba(te26[FM])[:,1])}}
ps25,ps26,single=[],[],[]
for seed in range(5):
    m=pipe(MLPClassifier(hidden_layer_sizes=h,alpha=a,early_stopping=True,validation_fraction=.15,n_iter_no_change=10,max_iter=300,random_state=seed)).fit(TR[FM],TR.success)
    p25=m.predict_proba(te[FM])[:,1]; ps25.append(p25); ps26.append(m.predict_proba(te26[FM])[:,1]); single.append(sc(te,p25))
out['mlp_single_seeds_2025']=single
out['mlp_5seed']={'2025':sc(te,np.mean(ps25,0)),'2026H1':sc(te26,np.mean(ps26,0))}
out['val']=res; out['best']=best
print(json.dumps(out,indent=1)); json.dump(out,open('/tmp/nn/nn_results.json','w'),indent=1)
