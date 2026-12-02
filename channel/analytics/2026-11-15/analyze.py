"""Rebuild this local channel audit from official exports and observed UI data."""
from pathlib import Path
import csv,json,math,datetime
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
B=Path(__file__).resolve().parent
LABELS={'XnksmVm1TrU':'NEAT','x3KN-yGr8Bc':'Fate','e_1LVOfUwjU':'Guitar','puNeUC08u8g':'Brain upload','xtXYrXWWozc':'Paid for lying','AnlrBQaUW7E':'OK message','VU4VrOMoOY4':'Billionaire swap','cxEze9GhHfk':'Girlfriend spy','bF6SLPHcyzU':'Time speeds up','ew6Kx6aZCpo':'England 1500'}
def rows(path):return list(csv.DictReader(path.read_text(encoding='utf-8-sig').splitlines()))
def number(s):return None if s in ['',None,'—','--'] else float(s)
def duration(s):
 if not s or s=='—':return None
 a=list(map(float,s.split(':')));return sum(v*60**i for i,v in enumerate(reversed(a)))
def save(name,data):(B/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
yt=[]
for row in rows(B/'exports/youtube-content/Table data.csv'):
 if row['Content'] not in LABELS:continue
 yt.append({'video':LABELS[row['Content']],'videoId':row['Content'],'published':row['Video publish time'],'durationSecondsRounded':number(row['Duration']),'views':int(row['Views']),'engagedViews':int(row['Engaged views']),'averageViewSeconds':duration(row['Average view duration']),'averagePercentageViewed':number(row['Average percentage viewed (%)']),'stayedToWatchPercent':number(row['Stayed to watch (%)']),'likes':int(row['Likes']),'shares':int(row['Shares']),'comments':int(row['Comments added']),'attributedSubscribers':number(row['Subscribers']),'source':'exports/youtube-content/Table data.csv'})
 assert yt[-1]['engagedViews']<=yt[-1]['views']
for r in yt:
 r['likesPer100Views']=round(r['likes']/r['views']*100,3)
 r['attributedSubscribersPer1000Views']=None if r['attributedSubscribers'] is None else round(r['attributedSubscribers']/r['views']*1000,3)
assert len(yt)==10
ret=json.loads((B/'youtube-retention.json').read_text())
for row in ret.values():assert len(row['points'])==100
# The curves are exported as positions 0..99%, not an exact timestamped frame series.
# Displayed durations are rounded. The computed seconds and drop windows are approximate.
tt=[]
for r in rows(B/'tiktok-summary.csv'):
 x={k:(r[k] if k in ['video','videoId','publishedLocal'] else r[k]=='true' if k=='provisional' else number(r[k])) for k in r};x['likesPer100Views']=round(x['likes']/x['views']*100,3);x['newFollowersPer1000Views']=round(x['newFollowers']/x['views']*1000,3);x['source']='tiktok-summary.csv';x['analyticsUrl']=f"https://www.tiktok.com/tiktokstudio/analytics/{x['videoId']}/overview?qa_enter_from=analytics";tt.append(x)
assert len(tt)==13 and len({r['videoId'] for r in tt})==13
samples=rows(B/'tiktok-retention-samples.csv')
assert len(samples)==29
for r in samples:assert 0<=float(r['retentionPercent'])<=100
ig=[]
for r in rows(B/'instagram-summary.csv'):
 x={k:r[k] if k in ['video','publishedDate','insightsUrl'] else number(r[k]) for k in r};den=x['views'] if x['views'] is not None else x['publicViews'];x['likesPer100Views']=None if den is None else round(x['likes']/den*100,3);x['engagedAccountsPer100Viewers']=None if x['viewers'] is None or x['accountsEngaged'] is None else round(x['accountsEngaged']/x['viewers']*100,3);x['source']='instagram-summary.csv';ig.append(x)
assert len(ig)==7
public_ig=rows(B/'instagram-public-views.csv')
notes={'observedDate':'2026-11-15','compiledAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'collection':'Read-only owner dashboards in Firefox. YouTube retention and content tables downloaded through the official CSV export UI. TikTok metrics and chart tooltips transcribed from the owner dashboard. Instagram data transcribed from owner insights and public profile.','scope':{'youtube':'Processed comparison UI: Oct 18–Nov 14, 2026. Export filenames end Nov 15, an export date boundary. Ten public Shorts published Nov 9–14 selected; new Nov 15 upload excluded. Five lifetime retention curves.','tiktok':'Lifetime live metrics for 13 posts, with 12 established posts and the new loneliness upload flagged provisional.','instagram':'Content insights menu Last 30 days; seven detailed reel records and 13 public profile counts.'},'limitations':['These are observational, small channel samples. Topic, upload age, audience, distribution and edits differ. The data does not establish a causal style effect.','The OK YouTube video has 72 engaged views; its per-second retention report shows Not enough data. No exact YouTube drop timestamps are inferred for it.','YouTube average view duration and percentage viewed are conditional on staying past the initial seconds. They are not a completion rate or directly comparable to TikTok average watch time.','Absolute YouTube retention can exceed 100% through rewatches. It is not a count of distinct people remaining.','YouTube curve positions are exported in one-percent increments and durations are rounded. Reported drop windows are approximate. Detailed activity CSVs contained headers only.','TikTok sampled chart times are rounded in the tooltip and sometimes floored differently in the lower playback label. Sampling precision is about one second; connecting lines are interpolation only.','TikTok full-watch percentage and the sampled retention curve are retained as separate platform metrics. They are not forced to equal one another.','The new loneliness TikTok upload showed 264 views, 177 seconds total play time, 2.78 seconds average watch time and 0% full watches. These totals imply different processed samples. It is excluded from established rankings.','Instagram web pages exposed no watch-time or retention curve. Missing values remain null, including older Isekai insight views, and accounts engaged on Paid for lying. Some displayed interaction totals do not sum to visible components; retain each metric separately.','An Instagram reel with 1,776 views was verified as Billionaire swap; Paid for lying has 171 views. Identical cast and close publication dates can cause mistaken title matching.','Public counts, live counters and processed analytics can differ. Do not silently mix them. Private legacy YouTube uploads and long-form videos are excluded from Short comparisons.'],'definitionSources':[{'title':'YouTube content metric definitions','url':'https://support.google.com/youtube/answer/12220281?hl=en'},{'title':'YouTube retention interpretation and processing delay','url':'https://support.google.com/youtube/answer/9314415?hl=en'}],'publishedFrameObservations':[{'video':'OK message','platform':'TikTok','time':'opening','observation':'The preview begins with an iMessage conversation and See you tonight? before the later OK conflict.','status':'observed in posted video preview'},{'video':'NEAT','platform':'YouTube','time':'approximately 5s','observation':'The published preview shows the study room, 1999, and Scientists gave caption.','status':'observed in posted video preview'},{'video':'Brain upload','platform':'TikTok','time':'approximately 6s','observation':'Scientists mapped a tiny worm caption appears while the same upload-machine and two-human-character composition remains.','status':'observed in posted video preview'}]}
save('youtube-public-shorts.json',yt);save('tiktok-observations.json',tt);save('instagram-observations.json',ig);save('methods.json',notes)
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'axes.spines.top':False,'axes.spines.right':False,'axes.edgecolor':'#cbd1db','axes.labelcolor':'#313947','xtick.color':'#5c6777','ytick.color':'#5c6777','text.color':'#17202e','savefig.facecolor':'white','svg.fonttype':'none'})
colors={'NEAT':'#2675d3','Paid for lying':'#26846d','OK message':'#6f50be','Guitar':'#c38a20','Brain upload':'#a65466','Fate':'#516d82','Billionaire swap':'#a3aab5','Girlfriend spy':'#78828f','Time speeds up':'#a3aab5','England 1500':'#a3aab5'}
fig,ax=plt.subplots(figsize=(10.6,7.2),dpi=160);fig.subplots_adjust(top=.83,bottom=.15,left=.11,right=.96)
for r in yt:
 focus=r['video'] in ['OK message','NEAT','Paid for lying','Guitar','Brain upload','Fate'];ax.scatter(r['stayedToWatchPercent'],r['averagePercentageViewed'],s=r['engagedViews'],c=colors[r['video']],alpha=.83 if focus else .5,edgecolors='white',linewidths=1.1,zorder=3)
offsets={'NEAT':(12,-4),'Paid for lying':(-52,22),'OK message':(-4,-28),'Guitar':(-56,-24),'Brain upload':(10,-20),'Fate':(-38,-24),'Girlfriend spy':(-22,22)}
for r in yt:
 if r['video'] not in offsets:continue
 dx,dy=offsets[r['video']];label=r['video']+('\n72 engaged views' if r['video']=='OK message' else '\n60 engaged views' if r['video']=='Girlfriend spy' else '');ax.annotate(label,(r['stayedToWatchPercent'],r['averagePercentageViewed']),xytext=(dx,dy),textcoords='offset points',fontsize=9.5,color=colors[r['video']],weight='bold' if r['video']=='OK message' else 'normal',arrowprops={'arrowstyle':'-','lw':.6,'color':'#c1c7d1'} if r['video'] in ['Guitar','Fate'] else None)
ax.set_xlim(0,100);ax.set_ylim(0,100);ax.set_xticks(range(0,101,20));ax.set_yticks(range(0,101,20));ax.grid(alpha=.24,zorder=0);ax.set_xlabel('Stayed to watch (%)',labelpad=12);ax.set_ylabel('Average percentage viewed among engaged viewers (%)',labelpad=12)
fig.text(.11,.945,'YouTube Shorts: entry and viewing depth',fontsize=20,weight='bold');fig.text(.11,.89,'Your public Shorts, Oct 18–Nov 14, 2026. Bubble area = engaged views.',fontsize=10.5,color='#5c6777');fig.text(.11,.04,'Descriptive snapshot. Upload ages and topics differ; the newer OK sample is small.',fontsize=9,color='#657184')
for ext in ['png','svg']:fig.savefig(B/f'entry-and-depth.{ext}')
plt.close(fig)
fig,axes=plt.subplots(1,2,figsize=(13.7,5.4),dpi=160);fig.subplots_adjust(top=.76,bottom=.23,left=.065,right=.98,wspace=.23)
slug_labels={'neat':'NEAT','lying':'Paid for lying','guitar':'Guitar','brain':'Brain upload','fate':'Fate'}
for slug,curve in ret.items():
 name=slug_labels[slug];axes[0].plot([p['secondsApprox'] for p in curve['points']],[p['retentionPercent'] for p in curve['points']],label=name,color=colors[name],lw=1.8)
axes[0].axvspan(4,8,color='#e9eef7',zorder=0);axes[0].set_xlim(0,16);axes[0].set_ylim(0,160);axes[0].set_title('YouTube: exported retention curves',loc='left',fontsize=12,pad=12);axes[0].set_xlabel('Approximate seconds after start');axes[0].set_ylabel('Absolute retention (%; can include replays)');axes[0].grid(alpha=.2);axes[0].legend(fontsize=8.3,ncol=2,loc='lower left',frameon=False)
for name in ['OK message','Paid for lying','Guitar','Brain upload']:
 ps=[(float(p['secondsApprox']),float(p['retentionPercent'])) for p in samples if p['video']==name and float(p['secondsApprox'])<=20];ps.sort();axes[1].plot([p[0] for p in ps],[p[1] for p in ps],label=name,color=colors[name],lw=1.8,marker='o',markersize=4)
axes[1].set_xlim(0,20);axes[1].set_ylim(0,105);axes[1].set_title('TikTok: observed chart samples',loc='left',fontsize=12,pad=12);axes[1].set_xlabel('Approximate seconds after start');axes[1].set_ylabel('Retention (%)');axes[1].grid(alpha=.2);axes[1].legend(fontsize=8.3,loc='upper right',frameon=False)
fig.text(.065,.925,'The opening and the first explanation beat need separate review',fontsize=17,weight='bold');fig.text(.065,.86,'Shaded region marks 4–8 seconds. Platform metrics use different definitions.',fontsize=10,color='#5c6777');fig.text(.065,.065,'YouTube: 100 exported position samples per video, with rounded durations.\nTikTok: rounded UI tooltips; lines connect measured points and do not reconstruct unobserved detail.',fontsize=9,color='#657184')
for ext in ['png','svg']:fig.savefig(B/f'retention-openings.{ext}')
plt.close(fig)
summary={'publicYoutubeShorts':len(yt),'establishedTikTokPosts':sum(not x['provisional'] for x in tt),'instagramDetailedRecords':len(ig),'highestYoutubeEntry':max(yt,key=lambda r:r['stayedToWatchPercent'])['video'],'highestSettledTikTokCompletion':max((x for x in tt if not x['provisional']),key=lambda r:r['fullWatchPercent'])['video'],'highestTikTokLikeRate':max((x for x in tt if not x['provisional']),key=lambda r:r['likesPer100Views'])['video'],'highestInstagramAccountsEngaged':max((x for x in ig if x['accountsEngaged'] is not None),key=lambda r:r['accountsEngaged'])['video']};save('summary.json',summary);print(json.dumps(summary,indent=2));print('Saved validated data and four local chart files.')
