/* يومياتي — إعدادات الأرقام في مكان واحد (اختبار المستوى + سلّم الكلمة + القصص). غيّر هنا بس. */
(function(){
window.ywConfig={
  placement:{perBand:8,passBand:5,seedWords:10,missedMax:12,listenPlays:2,speakLimitWords:40,minutes:'5-8'},
  ladder:{perDay:1,exerciseQuestions:3,aiBatch:5,aiDailyMax:2,seedCount:40,minRungs:3},
  story:{questions:3,shadowing:2,newWordsMax:6,episodes:5,rolePlayTurns:8},
  session:{reviewTarget:10,stepMinutes:10,steps:3},
  diary:{minSentences:3,maxMistakes:5,dailyMax:3,maxChars:2000,historyMax:400,pendingMax:30},
  level:{weeks:12,minPointsPerWeek:3,minWeeksForTrend:2,windowDays:7,minPlacementQs:15,cardPassGrade:3},
  input:{default:'mix',prepSeconds:60,prepExtraSeconds:30,prepMaxSeconds:300,showReplyText:true},
  sara:{minutes:10,maxReplyWords:25,minUserShare:0.6,topMistakes:3,maxTurns:40,dailyMax:3,minUserTurns:4,historyMax:60},
  reports:{key:'yw.reports.v1',max:300}
};
/* "فيه غلط؟" لأي محتوى جديد (مش دروس): بيسجّل البلاغ محليًا مع النسخة الاحتياطية */
window.ywReportItem=function(kind,id,prompt){
  const ov=h('div',{class:'modal',role:'dialog'}),ta=h('textarea',{placeholder:'إيه الغلط؟ (اختياري)',style:'width:100%;min-height:80px;padding:10px;border-radius:12px;border:1px solid var(--line)'});
  ov.append(h('div',{class:'card',style:'max-width:420px;width:100%'},h('h3',{text:'⚠️ فيه غلط؟'}),h('div',{class:'mist en',text:String(prompt||'').slice(0,160)}),ta,
    h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn',on:{click:()=>{const C=ywConfig.reports;let R=[];try{R=JSON.parse(localStorage.getItem(C.key)||'[]')}catch(e){}if(!Array.isArray(R))R=[];
      R.push({lesson:kind+':'+id,q:null,prompt:String(prompt||'').slice(0,120),note:ta.value.trim().slice(0,400),date:new Date().toISOString().slice(0,10)});try{localStorage.setItem(C.key,JSON.stringify(R.slice(-C.max)))}catch(e){}toast('اتسجّل — شكرًا ✅');ov.remove()}}},'ابعت'),
      h('button',{class:'btn ghost',on:{click:()=>ov.remove()}},'إلغاء'))));document.body.append(ov)};
})();
