import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for f in ['/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf','/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family':'Carlito','font.size':11,'axes.edgecolor':'#9a9a9a','axes.labelcolor':'#555','xtick.color':'#555','ytick.color':'#333'})
BG='#f6f4ef'; NAVY='#1f3864'; BLUE='#2e6bb5'; GREY='#b9bcc4'
def frame(w,h):
    fig,ax=plt.subplots(figsize=(w,h),dpi=220); fig.patch.set_facecolor(BG); ax.set_facecolor(BG)
    for s in ['top','right']: ax.spines[s].set_visible(False)
    return fig,ax
# Figure 1: coverage
fig,ax=frame(7.2,2.3)
rows=[('Funded',292062,246842),('Unsuccessful\n(failed, cancelled, suspended)',391396,185448)]
for i,(l,o,u) in enumerate(rows):
    y=1-i
    ax.barh(y+0.18,o,0.34,color=GREY); ax.barh(y-0.18,u,0.34,color=BLUE if i==0 else '#c0504d')
    ax.text(o+4000,y+0.18,f'Kickstarter official: {o:,}',va='center',fontsize=10,color='#444')
    ax.text(u+4000,y-0.18,f'in our data: {u:,}  ({u/o:.0%})',va='center',fontsize=10,color='#222',weight='bold')
ax.set_yticks([1,0]); ax.set_yticklabels([r[0] for r in rows]); ax.set_xlim(0,560000)
ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v,p:f'{int(v/1000)}k')); ax.set_xlabel('campaigns that ended before 1 January 2026')
fig.tight_layout(); fig.savefig('fig1_coverage.png',facecolor=BG)
# Figure 2: models
fig,ax=frame(7.2,3.0)
m=[('Category funding rate (baseline)',0.500),('XGBoost, compact Kaggle-style inputs (7 columns)',0.753),('Decision tree, depth 3',0.778),('Decision tree (grid search)',0.823),('Logistic regression',0.857),('Random forest (grid search)',0.858),('XGBoost + goal rule (final model)',0.859)]
for i,(l,v) in enumerate(m):
    y=len(m)-1-i; ax.barh(y,v,0.62,color=NAVY if 'final' in l else GREY); ax.text(v+0.008,y,f'{v:.3f}',va='center',fontsize=10)
ax.set_yticks(range(len(m))); ax.set_yticklabels([l for l,_ in m][::-1]); ax.set_xlim(0,1); ax.axvline(0.5,ls=':',color='#777',lw=1)
ax.set_xlabel('AUC within category, test year 2025 (0.5 = coin flip)'); fig.tight_layout(); fig.savefig('fig2_models.png',facecolor=BG)
# Figure 3: SHAP
fig,ax=frame(7.2,2.4)
s=[('Product type and market',34,0),('Founder track record',23,0),('Ambition: goal and length',19,1),('Presentation: video, pre-launch page',12,1),('Timing and preparation',9,1),('Pitch: title and blurb',4,1)]
for i,(l,v,c) in enumerate(s):
    y=len(s)-1-i; ax.barh(y,v,0.6,color=BLUE if c else GREY); ax.text(v+0.6,y,f'{v}%',va='center',fontsize=10)
ax.set_yticks(range(len(s))); ax.set_yticklabels([l for l,_,_ in s][::-1]); ax.set_xlim(0,40); ax.set_xlabel("share of the model's explanation (mean |SHAP|), test year 2025")
fig.tight_layout(); fig.savefig('fig3_shap.png',facecolor=BG)
# Figure 4: coach rules
fig,ax=frame(7.2,2.9)
r=[('Random',30.0),('Lowest official main-category rate',37.7),('Highest goal for the category',37.3),('Lowest subcategory rate (best category rule)',44.5),('Three yes/no questions',45.2),('One-page scorecard',47.6),('Our model',51.1)]
for i,(l,v) in enumerate(r):
    y=len(r)-1-i; ax.barh(y,v,0.62,color=NAVY if l=='Our model' else GREY); ax.text(v+0.5 if v<50 else v-0.6,y,f'{v:.1f}%',va='center',ha='left' if v<50 else 'right',fontsize=10,color='white' if v>=50 else 'black')
ax.axvline(53.6,ls='--',color='#c0504d',lw=1.2); ax.text(54.4,len(r)-1.0,'maximum\npossible\n53.6%',fontsize=9,color='#c0504d',va='top')
ax.set_yticks(range(len(r))); ax.set_yticklabels([l for l,_ in r][::-1]); ax.set_xlim(0,66)
ax.set_xlabel('failed campaigns reached with 30% capacity, in % of all failures (2025)'); fig.tight_layout(); fig.savefig('fig4_coach.png',facecolor=BG)
