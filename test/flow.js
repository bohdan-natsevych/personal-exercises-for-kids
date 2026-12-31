// the whole flow on stand-in phones: ticks, tests, confirming, paying, undoing, no internet, bad links
const {phone,sleep,until,server,wipe,errs,KEY,DB}=require('./dev.js'),plan=require('./plan.js');const TUE=plan.list('Tue'),FRI=plan.list('Fri'),FULL=plan.all+' stars = C$'+(plan.all/10).toFixed(2);let bad=0,n=0;const eq=(t,a,b)=>{n++;const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+t+(ok?'':'\n   got '+JSON.stringify(a)+'\n   want '+JSON.stringify(b)))};
const yes=async(t,f,ms)=>{n++;const ok=!!(await until(f,ms));if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+t)};const Z='0 stars = C$0.00',SAVED='Saved online. Any device that opens this link shows the same.';
(async()=>{await wipe();const hers=await phone('hers'),his=await phone('his');let a=await hers.open(),b=await his.open();
 await yes('both load',()=>a.score()===Z&&b.score()===Z&&a.note()===SAVED);
 // PIN and one session, two devices open at once
 await b.parent();await b.type('#pin-box','2468','Save PIN');eq('PIN set',!!b.panel('To pay'),true);let s=await server();eq('PIN itself is not in the data',JSON.stringify(s).includes('2468'),false);
 await a.day(1);await a.tickAll();await yes('all ticked',()=>a.end()===TUE+' of '+TUE+' exercises done.');await a.tap("I'm done");await yes('his page shows it waiting',()=>/Week 1, Tuesday/.test(b.panel('Waiting for you').textContent));
 await b.tap('Send back');await yes('sent back on hers',()=>/sent it back/.test(a.end()));await a.tap("I'm done");await yes('waiting again',()=>b.btn(b.panel('Waiting for you'),'Confirm'));
 const c=b.btn(b.panel('Waiting for you'),'Confirm');c.click();c.click();await yes('confirmed: 10 stars on both, once',()=>a.score()==='10 stars = C$1.00'&&b.score()==='10 stars = C$1.00');
 // closing and reopening
 await hers.shut();a=await hers.open();await yes('closed and opened again',()=>a.score()==='10 stars = C$1.00'&&a.note()===SAVED);
 await hers.shut();hers.clear();a=await hers.open();await yes('browser data cleared, same link: all back',()=>a.score()==='10 stars = C$1.00');
 const third=await phone('third');let t3=await third.open('/f/'+KEY+'/');await yes('a new device with the link (and a slash at the end)',()=>t3.score()==='10 stars = C$1.00');await third.shut();
 // rounds: one button each, an exercise counts when all of them are tapped, and the one mark that the first version of the page saved still means all rounds
 {await a.week(3);await a.day(1);const H='Hollow hold',V='V-ups',of=(n)=>n+' of '+TUE+' exercises done.',keys=async()=>{await until(()=>a.note()===SAVED);await sleep(150);return Object.keys(await server()).filter(k=>/^tick-3-tue/.test(k)).sort()};
  eq('three rounds on Tuesday',a.rounds(H),['Round 1 done','Round 2 done','Round 3 done']);await a.tap('Round 1 done',a.card(H));await a.tap('Round 3 done',a.card(H));eq('two of three rounds do not count yet',[a.rounds(H),a.end()],[['Round 1 done +','Round 2 done','Round 3 done +'],of(0)]);
  await a.tap('Round 2 done',a.card(H));eq('all three count',a.end(),of(1));await a.tap('Round 2 done',a.card(H));eq('and one can be taken back',a.end(),of(0));eq('saved round by round',await keys(),['tick-3-tue-hollow1','tick-3-tue-hollow3']);
  await fetch(DB+'/tick-3-tue-vups',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:{value:{stringValue:'yes'}}})});await yes('a tick from the first version counts as all rounds',()=>a.end()===of(1)&&a.rounds(V).every(t=>t.endsWith('+')));
  await a.tap('Round 2 done',a.card(V));eq('one round of it taken back keeps the others',[a.rounds(V),await keys()],[['Round 1 done +','Round 2 done','Round 3 done +'],['tick-3-tue-hollow1','tick-3-tue-hollow3','tick-3-tue-vups1','tick-3-tue-vups3']]);
  for(const t of [H,V])for(const r of [1,3])await a.tap('Round '+r+' done',a.card(t));eq('all taken back',await keys(),[]);
  await a.week(4);await a.day(1);eq('test week: round 2 opens after the test',a.rounds(H),['First tap Passed or Not yet']);await a.tap('Not yet',a.card(H));eq('the test is round 1',[a.rounds(H),a.end()],[['Round 2 done'],of(0)]);await a.tap('Round 2 done',a.card(H));eq('test and round 2 count',a.end(),of(1));await a.tap('Not yet',a.card(H));eq('without the test it does not count',a.end(),of(0));await a.tap('Passed',a.card(H));eq('and with it again it does',a.end(),of(1));await a.tap('Passed',a.card(H));
  await a.week(8);await a.day(4);const O='One-foot rises',P='Passé on toes';eq('tests only: no round button beside a test, one without a test',[a.rounds(O),a.rounds(P)],[[],['Round 1 done']]);await a.tap('Passed',a.card(O));eq('the test alone counts',a.end(),'1 of '+FRI+' exercises done.');await a.tap('Passed',a.card(O));
  eq('the stars did not move',a.score(),'10 stars = C$1.00');await until(()=>a.note()===SAVED)}
 // no internet
 await hers.net(false);await a.week(2);await a.day(1);a.qa('.tick').forEach(x=>x.click());await yes('without internet the ticks still show',()=>a.end()===TUE+' of '+TUE+' exercises done.');await yes('and the page says they are not online yet',()=>/not saved online yet/.test(a.note()),5000);
 await a.tap("I'm done");s=await server();eq('nothing reached the server',Object.keys(s).filter(k=>/-2-/.test(k)),[]);
 await hers.net(true);await yes('internet back: his page gets it',()=>/Week 2, Tuesday/.test(b.panel('Waiting for you').textContent),40000);await yes('her note is fine again',()=>a.note()===SAVED,15000);
 // taps without internet survive closing the browser
 await hers.net(false);await a.day(4);a.qa('.tick').forEach(x=>x.click());await sleep(300);await hers.shut();a=await hers.open();await yes('opened without internet: her last stars are shown',()=>a.score()==='10 stars = C$1.00'&&/No internet right now|not saved online yet/.test(a.note()),8000);
 await a.week(2);await a.day(4);await yes('the taps are still there',()=>a.end()===FRI+' of '+FRI+' exercises done.');await hers.net(true);await yes('and go online by themselves',()=>a.note()===SAVED,40000);s=await server();eq('all of them on the server',Object.keys(s).filter(k=>k.startsWith('tick-2-fri')).length,FRI*2);await a.tap("I'm done");
 // full week, excused, paid, undo
 await yes('Friday waits',()=>b.row('Week 2, Friday'));await b.tap('Confirm',b.row('Week 2, Friday'));await yes('Tuesday still waits',()=>b.row('Week 2, Tuesday'));await b.tap('Confirm',b.row('Week 2, Tuesday'));await yes('30 stars',()=>a.score()==='30 stars = C$3.00');
 while(!/Week 2$/.test(b.panel('Sessions by week').querySelector('.big').textContent))await b.tap('Later');await b.tap('Excuse',b.row('Sunday'));await yes('full week bonus with one excused',()=>a.score()==='40 stars = C$4.00');
 // Paid on two devices at the same moment
 const dad2=await phone('dad2');let b2=await dad2.open();await yes('second parent phone',()=>b2.score()==='40 stars = C$4.00');await b2.parent();await b2.type('#pin-box','1111','Open');eq('wrong PIN',!!b2.panel('To pay'),false);await b2.type('#pin-box','2468','Open');b.btn(b.d,'Paid C$4.00').click();b2.btn(b2.d,'Paid C$4.00').click();
 await yes('0 on all three',()=>a.score()===Z&&b.score()===Z&&b2.score()===Z);await sleep(200);s=await server();eq('one payment',Object.keys(s).filter(k=>k.startsWith('paid-')).length,1);await yes('payment listed',()=>/^Paid C\$4\.00 on /.test(b.row('Paid').textContent));
 await b.tap('Undo',b.row('Paid'));await yes('undone',()=>a.score()==='40 stars = C$4.00'&&b2.score()==='40 stars = C$4.00');await b2.tap('Paid C$4.00');await yes('paid again',()=>a.score()===Z);
 await b.type('#rate-box','2','Save');await yes('new rate saved',()=>/Saved/.test(b.panel('Settings').textContent));s=await server();eq('rate on the server',s.rate,{cents:{integerValue:'200'}});await dad2.shut();
 // test week 12, Friday, every kind of name in the plan passes the rules
 await hers.shut();a=await hers.open();await yes('loaded',()=>a.note()===SAVED);let refused=0;for(const w of [1,4,8,12,10]){await a.week(w);for(const d of [1,4,6]){await a.day(d);if(!/exercises done/.test(a.end()))continue;await a.tickAll();await a.tap("I'm done");await sleep(60);if(/was not saved/.test(a.note()))refused++}}
 {const t=Date.now();await yes('all arrive',()=>a.note()===SAVED,120000);console.log('     ('+(Date.now()-t)+' ms for about 420 saves in a burst)')}eq('nothing refused',refused,0);await sleep(300);s=await server();eq('sessions on the server',Object.keys(s).filter(k=>k.startsWith('done-')).length,2+15);eq('tests on the server',Object.keys(s).filter(k=>k.startsWith('test-')).length,plan.tests);
 // every week confirmed and paid at once: the biggest payment
 await hers.shut();await his.shut();const put=(id,f)=>fetch(DB+'/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({fields:f})}).then(r=>r.status);
 await wipe();for(let w=1;w<=plan.WEEKS;w++)for(const d of ['tue','fri','sun'])await put('ok-'+w+'-'+d,{value:{stringValue:'yes'}});for(const [k,v] of Object.entries(s))if(k.startsWith('test-'))await put(k,v);
 his.clear();b=await his.open();await yes('every star after the last week',()=>b.score()===FULL);if(b.score()!==FULL)console.log('    ',b.score(),b.note(),Object.keys(await server()).length);await b.parent();await b.type('#pin-box','2468','Save PIN');await b.tap('Paid C$'+(plan.all/10).toFixed(2));await yes('paid in one go',()=>b.score()===Z);await sleep(300);eq('accepted by the rules',[Object.keys(await server()).filter(k=>k.startsWith('paid-')).length,b.note()],[1,SAVED]);await his.shut();
 // bad links
 const x=await phone('stranger');let p=await x.open('/f/wrongwrongwrongwrongwrong22');await yes('wrong link says so',()=>/does not open any stars/.test(p.note()));eq('and shows no stars',[p.score(),p.q('.tick')?p.q('.tick').disabled:null],['hidden',p.q('.tick')?true:null]);await x.shut();
 p=await x.open('/');await yes('address without the long word',()=>/Open your private link/.test(p.note()));eq('no stars there',p.score(),'hidden');await p.parent();eq('parent area closed there',/private link/.test(p.q('main').textContent),true);await x.shut();
 // first opening without internet must not look like 0 stars
 const y=await phone('new');await y.net(false);p=await y.open();await sleep(11500);eq('no internet on a new device: no false 0',[p.score(),p.note()],['hidden','Your stars are still loading. Check the internet.']);await y.net(true);await yes('loads when the internet comes',()=>p.score()===Z,40000);await y.shut();
 // private window without any storage
 const z=await phone('private');p=await z.open(undefined,{noIdb:true});await yes('no browser storage: works online',()=>p.score()===Z);await z.shut();
 console.log('checks',n,'failed',bad,'page errors',errs);process.exit(bad||errs.length?1:0)})().catch(e=>{console.log('STOPPED',e,errs);process.exit(1)});
