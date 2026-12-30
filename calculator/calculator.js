{
const $=i=>document.getElementById(i);
const nf=(n,d)=>Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const usd=n=>(n<=-.005?'-':'')+'$'+nf(n,2);
const pct=n=>(n<=-.05?'-':'')+nf(n,1)+'%';
const num=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const some=(n,one,many)=>num(n)+' '+(n===1?one:many||one+'s');
const up=n=>Math.ceil(+n.toFixed(6));
// key: label, unit, example, quick picks
// Florida county tax: Florida Department of Revenue, form DR-15DSS for 2027. New York: Tax Department, Publication 718. Both read December 30, 2026.
const rates=o=>Object.fromEntries(Object.entries(o).flatMap(([p,c])=>c.split(',').map(x=>[x,+p])).sort((a,b)=>a[0].localeCompare(b[0])));
const FL=rates({'0':'Citrus,Collier','.5':'Hernando,Lee,Martin,Orange,Palm Beach,St. Johns,Volusia','1':'Baker,Bay,Bradford,Brevard,Charlotte,Dixie,Flagler,Glades,Hardee,Indian River,Jefferson,Lafayette,Lake,Levy,Manatee,Miami-Dade,Nassau,Okaloosa,Okeechobee,Pasco,Pinellas,Polk,Putnam,St. Lucie,Santa Rosa,Sarasota,Seminole,Sumter,Suwannee,Taylor,Union,Walton','1.25':'Broward','1.5':'Alachua,Calhoun,Clay,Columbia,DeSoto,Duval,Escambia,Franklin,Gulf,Hendry,Highlands,Hillsborough,Holmes,Jackson,Leon,Liberty,Madison,Marion,Monroe,Osceola,Wakulla,Washington','2':'Gadsden,Gilchrist,Hamilton'});
if(new Date().getFullYear()<2027)Object.assign(FL,{Broward:1,Gadsden:1.5,Gilchrist:1,Gulf:1});
const NY=rates({'7':'Saratoga,Warren,Washington','7.5':'Ontario','8.125':'Dutchess,Orange','8.25':'Herkimer','8.375':'Putnam,Rockland,Westchester','8.5':'Allegany','8.625':'Nassau','8.75':'Erie,Oneida,Suffolk','8.875':'New York City,Yonkers','8':'Albany,Broome,Cattaraugus,Cayuga,Chautauqua,Chemung,Chenango,Clinton,Columbia,Cortland,Delaware,Essex,Franklin,Fulton,Genesee,Greene,Hamilton,Jefferson,Lewis,Livingston,Madison,Monroe,Montgomery,Niagara,Onondaga,Orleans,Oswego,Otsego,Rensselaer,St. Lawrence,Schenectady,Schoharie,Schuyler,Seneca,Steuben,Sullivan,Tioga,Tompkins,Ulster,Wayne,Wyoming,Yates'});
const F={fl:['Florida county','','Orange',,FL,6],ny:['New York county or city','','New York City',,NY,0],withTax:['Price with tax in it','$',106.5],price:['Selling price','$',25],cost:['Your cost','$',15],units:['Units sold','',10],principal:['Amount borrowed or saved','$',1000],rate:['Interest rate per year','%',5],years:['Years','',1],fixed:['Monthly fixed costs','$',39],revenue:['Revenue','$',250],expenses:['All expenses','$',189],net:['Net profit','$',61],invested:['Money invested','$',189],orders:['Orders','',10],visitors:['Visitors','',500],ads:['Marketing spend','$',50],customers:['New customers','',10],markup:['Markup you want','%',60,[25,50,75,100,150]],feeRate:['Card fee rate','%',2.9],feeFlat:['Flat fee per sale','$',.3],bill:['Bill','$',50],tip:['Tip','%',20,[2,5,10,15,20,25,30,35]],people:['People splitting it','',1,[1,2,3,4,5]],
margin:['Margin you want','%',50,[30,40,50,60,70]],off:['Discount','%',20,[10,15,20,25,50]],ship:['Shipping you pay','$',5],adEach:['Ads per sale','$',2],goal:['Profit you want','$',500],adSales:['Sales from those ads','$',200],perYear:['Orders per year','',3],stay:['Years they stay','',2],avg:['Average order','$',40],before:['Before','$',200],after:['Now','$',250],loan:['Amount borrowed','$',5000],loanYears:['Years to pay it back','',3],loanRate:['Interest rate per year','%',9],start:['Money to start with','$',500],monthly:['Added every month','$',100],cash:['Cash you have','$',3000],spend:['Spent every month','$',400],earn:['Earned every month','$',150],amount:['Amount','$',80],taxRate:['Sales tax rate','%',6.5],part:['Percent','%',15],whole:['Total number','',240],hourly:['Pay per hour','$',25],hours:['Hours per week','',40],stock:['Items in stock','',60],sold:['Sold per day','',4],small:['This number','',45],materials:['Materials','$',200],jobHours:['Hours of work','',6],jobRate:['Your rate per hour','$',45],jobUp:['Extra for overhead and profit','%',20,[0,10,15,20,30]],want:['Pay you want per year','$',60000],bills:['Business bills per year','$',12000],billable:['Paid hours per week','',30],weeks:['Weeks you work per year','',48],miles:['Miles','',120],mpg:['Miles per gallon','',25],gas:['Gas price per gallon','$',3.25],long:['Length in feet','',12],wide:['Width in feet','',10],foot:['Price per square foot','$',4]};
// slide bars for percentages: lowest, highest, step
const R={tip:[0,50,1],off:[0,90,1],margin:[0,90,1],markup:[0,300,5],part:[0,100,1],jobUp:[0,100,1]};
const bad=t=>({a:'—',s:t});
const G=['Percent','Taxes','Pricing','Sales','Money','Jobs'],K=G.length,A=K+1;
// group, name, what it is, formula, fields, sum -> a = answer, s = steps, n = note
const L=[
[2,'Profit','What you keep from one sale.','Price − Cost',['price','cost'],v=>({a:usd(v.price-v.cost),s:`${usd(v.price)} − ${usd(v.cost)}`,n:v.price<v.cost?'You are losing money on each sale.':'',l:v.price>v.cost,b:v.price?(v.price-v.cost)/v.price*100:0})],
[2,'Margin','How much of the price is profit.','(Profit ÷ Price) × 100',['price','cost'],v=>v.price?{a:pct((v.price-v.cost)/v.price*100),s:`Profit ${usd(v.price-v.cost)} ÷ price ${usd(v.price)} × 100`,l:v.price>v.cost,b:(v.price-v.cost)/v.price*100}:bad('Price has to be more than zero.')],
[2,'Markup','How much you add on top of your cost.','(Profit ÷ Cost) × 100',['price','cost'],v=>v.cost?{a:pct((v.price-v.cost)/v.cost*100),s:`Profit ${usd(v.price-v.cost)} ÷ cost ${usd(v.cost)} × 100`}:bad('Cost has to be more than zero.')],
[2,'Price by margin','The price that leaves you the margin you want.','Cost ÷ (1 − Margin)',['cost','margin'],v=>v.margin<100?{a:usd(v.cost/(1-v.margin/100)),s:`${usd(v.cost)} ÷ (100% − ${num(v.margin)}%)`,n:`Profit per sale: ${usd(v.cost/(1-v.margin/100)-v.cost)}`}:bad('Margin has to be under 100%.')],
[2,'Price by markup','The price that gives you the markup you want.','Cost × (1 + Markup)',['cost','markup'],v=>({a:usd(v.cost*(1+v.markup/100)),s:`${usd(v.cost)} + ${num(v.markup)}% markup`,n:`Profit per sale: ${usd(v.cost*v.markup/100)}`})],
[2,'Real profit','What is left after shipping, ads and card fees.','Price − Cost − Shipping − Ads − Card fee',['price','cost','ship','adEach','feeRate','feeFlat'],v=>{const f=v.price*v.feeRate/100+v.feeFlat,p=v.price-v.cost-v.ship-v.adEach-f;return{a:usd(p),s:`${usd(v.price)} − ${usd(v.cost)} − ${usd(v.ship)} − ${usd(v.adEach)} − ${usd(f)} card fee`,n:p<0?'You are losing money on each sale.':v.price?`Real margin: ${pct(p/v.price*100)}`:'',l:p>0,b:v.price?p/v.price*100:0}}],
[2,'Discount','The sale price, and what you still make.','Price × (1 − Discount)',['price','off','cost'],v=>{const p=v.price*(1-v.off/100);return{a:usd(p),s:`${usd(v.price)} − ${num(v.off)}%`,n:p<v.cost?`Careful: you lose ${usd(v.cost-p)} on each one.`:`You still make ${usd(p-v.cost)} on each one.`,l:p>v.cost}}],
[2,'Card fee','What the card company takes from one sale.','(Price × Rate) + Flat fee',['price','feeRate','feeFlat'],v=>({a:usd(v.price*v.feeRate/100+v.feeFlat),s:`${usd(v.price)} × ${num(v.feeRate)}% + ${usd(v.feeFlat)}`,n:'Include any shipping the customer pays in the price.'})],
[2,'Loss','What you lose when cost is higher than price.','Cost − Price',['cost','price'],v=>v.cost>v.price?{a:usd(v.cost-v.price),s:`${usd(v.cost)} − ${usd(v.price)}`,n:'Lost on each sale.'}:{a:'No loss',s:`Your price of ${usd(v.price)} covers your cost of ${usd(v.cost)}.`}],
[3,'Revenue','All the money coming in.','Price × Units sold',['price','units'],v=>({a:usd(v.price*v.units),s:`${usd(v.price)} × ${num(v.units)}`})],
[3,'Break-even','How many you must sell to cover fixed costs.','Fixed costs ÷ (Price − Cost)',['fixed','price','cost'],v=>{const p=v.price-v.cost;if(p<=0)return bad('Price has to be higher than cost to break even.');return{a:some(up(v.fixed/p),'unit'),s:`${usd(v.fixed)} ÷ ${usd(p)} = ${num(v.fixed/p)}, rounded up`}}],
[3,'Sales goal','How many you must sell to make the profit you want.','(Fixed costs + Goal) ÷ (Price − Cost)',['goal','fixed','price','cost'],v=>{const p=v.price-v.cost;if(p<=0)return bad('Price has to be higher than cost to make a profit.');const u=up((v.fixed+v.goal)/p);return{a:some(u,'unit'),s:`(${usd(v.fixed)} + ${usd(v.goal)}) ÷ ${usd(p)}, rounded up`,n:`In a 30-day month, about ${num(up(u/30))} a day.`}}],
[3,'Average order','What a typical order is worth.','Revenue ÷ Orders',['revenue','orders'],v=>v.orders?{a:usd(v.revenue/v.orders),s:`${usd(v.revenue)} ÷ ${num(v.orders)}`}:bad('Orders has to be more than zero.')],
[3,'Conversion rate','How many visitors end up buying.','(Orders ÷ Visitors) × 100',['orders','visitors'],v=>v.visitors?{a:pct(v.orders/v.visitors*100),s:`${num(v.orders)} ÷ ${num(v.visitors)} × 100`,b:v.orders/v.visitors*100}:bad('Visitors has to be more than zero.')],
[3,'Customer cost','What you spend to win one new customer.','Marketing spend ÷ New customers',['ads','customers'],v=>v.customers?{a:usd(v.ads/v.customers),s:`${usd(v.ads)} ÷ ${num(v.customers)}`}:bad('New customers has to be more than zero.')],
[3,'Customer value','What one customer spends with you over time.','Average order × Orders per year × Years',['avg','perYear','stay'],v=>({a:usd(v.avg*v.perYear*v.stay),s:`${usd(v.avg)} × ${num(v.perYear)} × ${some(v.stay,'year')}`,n:'This is sales, not profit.'})],
[3,'Ad return','Sales you get back for each ad dollar.','Sales from ads ÷ Marketing spend',['adSales','ads'],v=>v.ads?{a:usd(v.adSales/v.ads),s:`${usd(v.adSales)} ÷ ${usd(v.ads)}`,n:v.adSales<v.ads?'The ads cost more than they sold.':'Back in sales for every $1.00 spent, before product costs.'}:bad('Marketing spend has to be more than zero.')],
[3,'Stock left','How long your stock will last.','Items in stock ÷ Sold per day',['stock','sold'],v=>v.sold?{a:some(Math.floor(v.stock/v.sold),'day'),s:`${num(v.stock)} ÷ ${num(v.sold)} a day`,n:'Reorder before then, and allow for delivery time.'}:bad('Sold per day has to be more than zero.')],
[0,'What percent','What percent one number is of another.','(This number ÷ Total) × 100',['small','whole'],v=>v.whole?{a:pct(v.small/v.whole*100),s:`${num(v.small)} ÷ ${num(v.whole)} × 100`,b:v.small/v.whole*100}:bad('The total has to be more than zero.')],
[0,'Up or down','How much a number went up or down.','((Now − Before) ÷ Before) × 100',['before','after'],v=>v.before>0?{a:(v.after>v.before?'+':'')+pct((v.after-v.before)/v.before*100),s:`(${usd(v.after)} − ${usd(v.before)}) ÷ ${usd(v.before)} × 100`,n:v.after===v.before?'No change.':v.after<v.before?`Down ${usd(v.before-v.after)}`:`Up ${usd(v.after-v.before)}`}:bad('Before has to be more than zero.')],
[5,'Job quote','What to charge for a job.','(Materials + Hours × Rate) + Extra',['materials','jobHours','jobRate','jobUp'],v=>{const w=v.jobHours*v.jobRate,b=v.materials+w,x=b*v.jobUp/100;return{a:usd(b+x),s:`Materials ${usd(v.materials)} + work ${usd(w)} + extra ${usd(x)}`,n:'Add sales tax if your area charges it.'}}],
[5,'Hourly rate','What to charge per hour to earn what you want.','(Pay + Bills) ÷ Hours you get paid for',['want','bills','billable','weeks'],v=>{const h=v.billable*v.weeks;return h?{a:usd((v.want+v.bills)/h),s:`(${usd(v.want)} + ${usd(v.bills)}) ÷ ${num(h)} hours`,n:'Before taxes.'}:bad('Hours and weeks have to be more than zero.')}],
[5,'Price by area','The size of a space and what it costs.','Length × Width × Price per square foot',['long','wide','foot'],v=>{const a=v.long*v.wide;return{a:usd(a*v.foot),s:`${num(a)} square feet × ${usd(v.foot)}`,n:`With 10% extra for waste: ${usd(a*v.foot*1.1)}`}}],
[5,'Driving cost','What the gas costs for a trip.','(Miles ÷ Miles per gallon) × Gas price',['miles','mpg','gas'],v=>v.mpg?{a:usd(v.miles/v.mpg*v.gas),s:`${num(v.miles/v.mpg)} gallons × ${usd(v.gas)}`,n:'Gas only, one way. Double it for a round trip.'}:bad('Miles per gallon has to be more than zero.')],
[4,'Net profit','What is left after every bill.','Revenue − All expenses',['revenue','expenses'],v=>({a:usd(v.revenue-v.expenses),s:`${usd(v.revenue)} − ${usd(v.expenses)}`,n:v.revenue<v.expenses?'You spent more than you made.':v.revenue?`Net margin: ${pct((v.revenue-v.expenses)/v.revenue*100)}`:'',l:v.revenue>v.expenses,b:v.revenue?(v.revenue-v.expenses)/v.revenue*100:0})],
[4,'ROI','What you got back on the money you put in.','(Net profit ÷ Money invested) × 100',['net','invested'],v=>v.invested?{a:pct(v.net/v.invested*100),s:`${usd(v.net)} ÷ ${usd(v.invested)} × 100`}:bad('Money invested has to be more than zero.')],
[4,'Cash left','How many months your cash will last.','Cash ÷ (Spent − Earned)',['cash','spend','earn'],v=>{const b=v.spend-v.earn;return b<=0?{a:'No limit',s:'You earn at least as much as you spend.'}:{a:some(Math.floor(v.cash/b*10)/10,'month'),s:`${usd(v.cash)} ÷ ${usd(b)} going out each month`}}],
[4,'Loan payment','What a loan costs you each month.','Equal monthly payments with interest',['loan','loanRate','loanYears'],v=>{const n=Math.round(v.loanYears*12),r=v.loanRate/1200;if(n<1)return bad('Years has to be more than zero.');const p=r?v.loan*r/(1-(1+r)**-n):v.loan/n;return{a:usd(p),s:`${usd(v.loan)} at ${num(v.loanRate)}% over ${some(n,'payment')}`,n:`Total interest: ${usd(p*n-v.loan)}. An estimate, without lender fees.`}}],
[4,'Savings growth','What your savings can grow to.','Start + monthly deposits + interest',['start','monthly','rate','years'],v=>{const n=Math.round(v.years*12),r=v.rate/1200,g=(1+r)**n,t=v.start*g+(r?v.monthly*(g-1)/r:v.monthly*n),put=v.start+v.monthly*n;return{a:usd(t),s:`${usd(put)} put in over ${some(n,'month')}`,n:`Interest earned: ${usd(t-put)}, if the rate stays the same.`}}],
[4,'Simple interest','What borrowing costs, or what savings earn.','Principal × Rate × Time',['principal','rate','years'],v=>{const i=v.principal*v.rate/100*v.years;return{a:usd(i),s:`${usd(v.principal)} × ${num(v.rate)}% × ${some(v.years,'year')}`,n:`Total with interest: ${usd(v.principal+i)}`}}],
[0,'Percent of','A percent of any number.','Number × Percent',['part','whole'],v=>({a:num(v.whole*v.part/100),s:`${num(v.part)}% × ${num(v.whole)}`,n:`Added on: ${num(v.whole*(1+v.part/100))}. Taken off: ${num(v.whole*(1-v.part/100))}.`,b:v.part})],
[1,'Florida','Florida sales tax for your county.','6% state tax + county tax',['amount','fl'],v=>{const p=FL[v.fl],a=v.amount*.06,b=Math.min(v.amount,5000)*p/100,t=Math.round(+((a+b)*100).toFixed(6))/100;return{a:usd(t),s:`6% state + ${num(p)}% ${v.fl} County = ${num(6+p)}%`,n:`Total with tax: ${usd(v.amount+t)}`+(v.amount>5000&&p?'. County tax counts only on the first $5,000 of a single item.':'')}}],
[1,'New York','New York sales tax where you sell.','4% state tax + local tax',['amount','ny'],v=>{const p=NY[v.ny],t=Math.round(+(v.amount*p).toFixed(6))/100;return{a:usd(t),s:`${usd(v.amount)} × ${p}% in ${v.ny}`,n:`Total with tax: ${usd(v.amount+t)}`}}],
[1,'Take tax out','The price before tax, when tax is already in it.','Price ÷ (1 + Tax rate)',['withTax','taxRate'],v=>{const b=v.withTax/(1+v.taxRate/100);return{a:usd(b),s:`${usd(v.withTax)} ÷ ${+(1+v.taxRate/100).toFixed(5)}`,n:`Tax inside the price: ${usd(v.withTax-b)}`}}],
[1,'Other places','The tax, and the total to charge.','Amount × Tax rate',['amount','taxRate'],v=>{const t=Math.round(v.amount*v.taxRate)/100;return{a:usd(t),s:`${usd(v.amount)} × ${num(v.taxRate)}%`,n:`Total with tax: ${usd(v.amount+t)}. Put in the rate for your area.`}}],
[0,'Tip','What to leave, and what each person pays.','Bill × Tip %',['bill','tip','people'],v=>{if(v.people<1||v.people%1)return bad('People has to be a whole number, 1 or more.');const t=Math.round(v.bill*v.tip)/100,all=v.bill+t;return{a:usd(t),s:`${usd(v.bill)} × ${num(v.tip)}%`,n:`Total with tip: ${usd(all)}`+(v.people>1?`. Each of ${num(v.people)} pays ${usd(up(all/v.people*100)/100)}.`:'')}}],
[5,'Yearly pay','What an hourly rate adds up to.','Hourly × Hours × 52 weeks',['hourly','hours'],v=>{const y=v.hourly*v.hours*52;return{a:usd(y),s:`${usd(v.hourly)} × ${num(v.hours)} hours × 52 weeks`,n:`About ${usd(y/12)} a month, before taxes.`}}]
];
const first=['Percent of','Tip'];L.sort((a,b)=>a[0]-b[0]||(first.includes(b[1])-first.includes(a[1]))||(a[1]==='Tip')-(b[1]==='Tip')*1);
// percentage tables: field, percents, headings, cells
const T={
'Percent of':['part',[5,10,15,20,25,30,40,50,75,100],['Amount','Added on'],(p,v)=>[num(v.whole*p/100),num(v.whole*(1+p/100))]],
'Tip':['tip',[2,5,10,15,20,25,30,35],['Tip','Total'],(p,v)=>{const t=Math.round(v.bill*p)/100;return[usd(t),usd(v.bill+t)]}],
'Discount':['off',[5,10,15,20,25,30,40,50],['Sale price','You make'],(p,v)=>[usd(v.price*(1-p/100)),usd(v.price*(1-p/100)-v.cost)]],
'Price by margin':['margin',[20,30,40,50,60,70,80],['Sell at','You make'],(p,v)=>[usd(v.cost/(1-p/100)),usd(v.cost/(1-p/100)-v.cost)]],
'Price by markup':['markup',[25,50,75,100,150,200],['Sell at','You make'],(p,v)=>[usd(v.cost*(1+p/100)),usd(v.cost*p/100)]]};
const X={
'Florida':['Florida taxes at a glance',['No state income tax on people’s pay.','Sales tax is 6%, and most counties add their own.','Most groceries and medicine have no sales tax.','Companies taxed as corporations pay 5.5% on Florida profit. People in business for themselves (sole proprietors) don’t.','New employers pay 2.7% unemployment tax on the first $7,000 of each worker’s pay.']],
'New York':['New York taxes at a glance',['The state has its own income tax. New York City and Yonkers add one too.','Sales tax is 4% for the state plus local tax, so 7% to 8.875% in total.','Clothes and shoes under $110 each have no state sales tax. New York City charges none on them either.']]};
const ex=()=>Object.fromEntries(Object.entries(F).map(([k,f])=>[k,String(f[2])]));
// g = open tab (K is the keypad), i = formula, v = numbers, k = keypad sum. All of it stays in this browser.
let S={g:A,i:0,v:ex(),k:'',say:false,saved:[]};
try{const o=JSON.parse(localStorage.getItem('sircarl-calc'));if(o&&o.v){const i=L.findIndex(f=>f[1]===o.name);S={g:o.all&&(G[o.g]||o.g===K)?o.g:A,i:i<0?0:i,v:{...S.v,...o.v},k:String(o.k||''),say:!!o.say,saved:Array.isArray(o.saved)?o.saved.filter(x=>x&&x.t&&x.a).slice(0,20):[]};if(S.g<K)S.g=L[S.i][0]}}catch{}
const keep=()=>{try{localStorage.setItem('sircarl-calc',JSON.stringify({all:1,g:S.g,name:L[S.i][1],v:S.v,k:S.k,say:S.say,saved:S.saved}))}catch{}};
const read=k=>{if(F[k][4])return F[k][4][S.v[k]]===undefined?F[k][2]:S.v[k];const t=String(S.v[k]).replace(/[$,%\s]/g,'');return t===''||!isFinite(t)?null:+t};
// Voice: the phone's own, British and male where there is one, like Sir Carl's.
// Sir Carl's mouth moves while the voice reads, and he nods when something is picked.
const face=document.querySelector('.face');let now;
const nod=()=>{face.classList.remove('nod');void face.offsetWidth;face.classList.add('nod')};
let later,ready=false;const V=window.speechSynthesis;
const words=t=>t.replace(/−/g,' minus ').replace(/×/g,' times ').replace(/÷/g,' divided by ').replace(/\+/g,' plus ').replace(/(^|\s)-\$/g,'$1minus $').replace(/%/g,' percent').replace(/=/g,' equals ').replace(/[()]/g,', ');
const talk=t=>{if(!V)return;try{V.cancel();const u=new SpeechSynthesisUtterance(words(t)),a=V.getVoices(),p=a.find(x=>/daniel|arthur|oliver/i.test(x.name)&&/^en/i.test(x.lang))||a.find(x=>/en.GB/i.test(x.lang));if(p)u.voice=p;u.lang=p?p.lang:'en-GB';now=u;u.onstart=()=>{if(now===u)face.classList.add('talk')};u.onend=u.onerror=()=>{if(now===u)face.classList.remove('talk')};V.speak(u)}catch{}};
const speak=()=>talk(`${L[S.i][1]}: ${$('out').textContent}. ${$('steps').textContent}. ${$('note').textContent}`);
const flash=(b,t)=>{const o=b.dataset.o||(b.dataset.o=b.textContent);b.textContent=t;setTimeout(()=>b.textContent=o,1600)};
const list=()=>{$('saved').hidden=!S.saved.length;$('slist').replaceChildren(...S.saved.map((x,i)=>{const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('strong'),p=document.createElement('span'),k=document.createElement('button');b.textContent=x.a;p.textContent=x.t+': '+x.s;k.textContent='Remove';k.dataset.i=i;k.setAttribute('aria-label','Remove '+x.t+' '+x.a);d.append(b,p);li.append(d,k);return li}))};
const calc=()=>{
  const f=L[S.i],v={};let miss,neg;
  for(const k of f[4]){v[k]=read(k);if(v[k]===null)miss??=F[k][0];else if(v[k]<0&&k!=='net')neg??=F[k][0]}
  for(const b of $('fields').querySelectorAll('button'))b.setAttribute('aria-pressed',v[b.dataset.k]===+b.dataset.q);
  let r=miss?bad(`Enter a number for: ${miss.toLowerCase()}.`):neg?bad(`${neg} can’t be below zero.`):f[5](v);
  if(/∞|NaN/.test(r.a+r.s+(r.n||'')))r=bad('Those numbers are too big to work out.');
  for(const e of $('fields').querySelectorAll('input[type=range]')){const k=e.dataset.k,n=v[k]??0,[a,b]=R[k];if(+e.value!==n)e.value=n;e.style.setProperty('--p',Math.max(0,Math.min(100,(n-a)/(b-a)*100))+'%');e.setAttribute('aria-valuetext',num(n)+'%, '+r.a);$('rp-'+k).textContent=num(n)+'%';$('ra-'+k).textContent=r.a}
  $('out').textContent=r.a;$('steps').textContent=r.s;$('note').textContent=r.n||'';
  const ok=r.a!=='—';$('ans').dataset.l=r.l===undefined?'':r.l?'good':'bad';
  $('bar').hidden=!ok||r.b===undefined;$('fill').style.width=Math.max(0,Math.min(100,r.b||0))+'%';
  const t=T[f[1]],can=t&&f[4].every(k=>k===t[0]||v[k]>=0&&v[k]!==null);$('table').hidden=!can;
  if(can){$('h1').textContent=t[2][0];$('h2').textContent=t[2][1];$('rows').innerHTML=t[1].map(p=>{const c=t[3](p,v);return`<tr data-p="${p}"${v[t[0]]===p?' class="on"':''}><th scope="row"><button data-p="${p}">${p}%</button></th><td>${c[0]}</td><td>${c[1]}</td></tr>`}).join('')}
  $('save').disabled=$('copy').disabled=$('hear').disabled=!ok;keep();
  clearTimeout(later);if(S.say&&ready&&ok)later=setTimeout(speak,1100);
};
const show=()=>{
  const pad=S.g===K,f=L[S.i];document.body.dataset.g=S.g;
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',+b.dataset.t===S.g);
  $('app').hidden=pad;$('pad').hidden=!pad;
  if(pad)return key();
  $('picks').innerHTML=L.map((x,i)=>S.g===A||x[0]===S.g?(S.g===A&&(!i||L[i-1][0]!==x[0])?`<h3 data-h="${x[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[x[0]]}"/></svg>${G[x[0]]}</h3>`:'')+`<button id="f-${i}" data-h="${x[0]}" data-i="${i}" aria-pressed="${i===S.i}"><i></i>${x[1]}</button>`:'').join('');
  $('calc').dataset.h=f[0];$('name').textContent=f[1];$('what').textContent=f[2];$('rule').textContent=f[3];
  $('fields').innerHTML=f[4].map(k=>F[k][4]?`<label class="wide" for="in-${k}">${F[k][0]}<span class="box"><select id="in-${k}" data-k="${k}">${Object.entries(F[k][4]).map(([c,p])=>`<option value="${c}">${c} (${+(F[k][5]+p).toFixed(3)}%)</option>`).join('')}</select></span></label>`:`<label for="in-${k}">${F[k][0]}<span class="box">${F[k][1]==='$'?'$':''}<input id="in-${k}" data-k="${k}" inputmode="decimal" autocomplete="off">${F[k][1]==='%'?'%':''}</span></label>`+(R[k]?`<div class="slide"><div class="read"><b id="rp-${k}"></b><span id="ra-${k}"></span></div><input type="range" id="sl-${k}" data-k="${k}" min="${R[k][0]}" max="${R[k][1]}" step="${R[k][2]}" aria-label="Slide to change: ${F[k][0]}"><div class="ends"><span>− Less</span><span>More +</span></div></div>`:'')+(F[k][3]?`<div class="quick" role="group" aria-label="${F[k][0]}">${F[k][3].map(q=>`<button data-k="${k}" data-q="${q}">${q}${F[k][1]}</button>`).join('')}</div>`:'')).join('');
  for(const e of $('fields').querySelectorAll('input:not([type=range]),select'))e.value=read(e.dataset.k)===null?'':F[e.dataset.k][4]?read(e.dataset.k):S.v[e.dataset.k];
  const x=X[f[1]];$('facts').hidden=!x;if(x){$('ft').textContent=x[0];$('fl').innerHTML=x[1].map(t=>`<li>${t}</li>`).join('')}
  calc();
};
// Keypad. 200 + 10% means 200 plus ten percent of it, like a desk calculator.
const solve=t=>{
  const q=t.match(/\d*\.?\d+|\d+\.|[-+×÷%()]/g)||[];let p=0;
  const one=()=>{let s=1;while(q[p]==='-'){s=-s;p++}let n;if(q[p]==='('){p++;n=sum().n;if(q[p]===')')p++}else n=q[p]===undefined?NaN:Number(q[p++]);let c=false;while(q[p]==='%'){n/=100;p++;c=true}return{n:s*n,c}};
  const mul=()=>{let l=one();while(q[p]==='×'||q[p]==='÷'){const o=q[p++],r=one();l={n:o==='×'?l.n*r.n:l.n/r.n,c:false}}return l};
  const sum=()=>{let l=mul();while(q[p]==='+'||q[p]==='-'){const o=q[p++],r=mul(),x=r.c?l.n*r.n:r.n;l={n:o==='+'?l.n+x:l.n-x,c:false}}return l};
  const n=sum().n;return p<q.length?NaN:n;
};
const long=n=>n.toLocaleString('en-US',{maximumFractionDigits:8});
let done=false;
const key=c=>{
  let k=S.k;
  if(c==='C')k='';else if(c==='⌫')k=k.slice(0,-1);
  else if(c==='='){const n=solve(k);if(k&&isFinite(n)){$('sum').textContent=pretty(k)+' =';nod();S.k=String(+n.toFixed(8)).includes('e')?k:String(+n.toFixed(8));$('res').textContent=long(n);done=true;if(S.say)talk($('sum').textContent+' '+long(n));return keep()}if(k)$('res').textContent=/÷0(?![.\d])/.test(k)?'Can’t divide by zero':'Check the sum';return}
  else if(c){
    if(done&&/[\d.(]/.test(c))k='';
    if(/[+×÷]/.test(c)&&!k)k='0';
    if(/[+×÷-]/.test(c)&&/[+×÷-]$/.test(k)&&!(c==='-'&&/[×÷]$/.test(k)))k=k.replace(/[+×÷-]+$/,'');
    if(c==='.'&&/\d*\.\d*$/.test(k))return;
    if(c==='%'&&!/[\d.)]$/.test(k))return;
    if(k.length<60)k+=c;
  }
  done=false;S.k=k;const n=solve(k);
  $('sum').textContent=pretty(k)||' ';$('res').textContent=!k?'0':isFinite(n)?long(n):$('res').textContent;keep();
};
const pretty=t=>t.replace(/\d+/g,(m,i)=>t[i-1]==='.'?m:m.replace(/\B(?=(\d{3})+$)/g,',')).replace(/([+×÷-])/g,' $1 ').replace(/-/g,'−').trim();
$('keys').innerHTML=['C','(',')','÷','7','8','9','×','4','5','6','-','1','2','3','+','0','.','%','='].map(c=>`<button data-c="${c}"${/[÷×+-]/.test(c)?' class="op"':c==='='?' class="eq"':/[C()%]/.test(c)?' class="fn"':''}>${c==='-'?'−':c}</button>`).join('');
$('pad').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.c)};
const I=['M7 17 17 7M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM16 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z','M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6','M4 12V5a1 1 0 0 1 1-1h7l8 8-8 8ZM8.5 8.5h.01','M4 19V5M4 19h16M8 16v-4M12.5 16V8M17 16V5.5','M3 7h18v10H3ZM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 12h.01M18 12h.01','m14 7 3-3a5 5 0 0 1-6 6l-6.5 6.5a2 2 0 0 0 3 3L14 13a5 5 0 0 0 6-6l-3 3-3-1Z','M6 3h12v18H6ZM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01','M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z'];
$('tabs').innerHTML=[[A,'All'],...[...G,'Keypad'].entries()].map(([i,g])=>`<button id="t-${i}" data-h="${i}" data-t="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[i]}"/></svg>${g}</button>`).join('');
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.g=+b.dataset.t;if(S.g<K&&L[S.i][0]!==S.g)S.i=L.findIndex(f=>f[0]===S.g);show();keep()};
$('picks').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.i=+b.dataset.i;show();nod();if(innerWidth<=700)$('calc').scrollIntoView({block:S.g===A?'start':'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('fields').oninput=e=>{const k=e.target.dataset.k;S.v[k]=e.target.value;if(e.target.type==='range')$('in-'+k).value=e.target.value;calc()};
$('fields').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.v[b.dataset.k]=b.dataset.q;$('in-'+b.dataset.k).value=b.dataset.q;calc()};
$('fields').addEventListener('focusin',e=>{if(e.target.type!=='range')e.target.select?.()});
$('clear').onclick=()=>{for(const k of L[S.i][4])if(!F[k][4])S.v[k]='';show();$('fields').querySelector('input').focus()};
$('reset').onclick=()=>{const d=ex();for(const k of L[S.i][4])S.v[k]=d[k];show()};
addEventListener('keydown',e=>{if(S.g!==K||e.metaKey||e.ctrlKey||e.altKey)return;const c={'*':'×',x:'×','/':'÷',Enter:'=',Backspace:'⌫',Escape:'C'}[e.key]||e.key;if(/^[\d.+\-×÷%()=C⌫]$/.test(c)){e.preventDefault();key(c)}});
$('rows').onclick=e=>{const p=e.target.closest('tr')?.dataset.p;if(!p)return;const k=T[L[S.i][1]][0];S.v[k]=p;$('in-'+k).value=p;calc()};
const sayUI=()=>{$('say').setAttribute('aria-pressed',S.say);$('sayt').textContent=S.say?'Voice on':'Voice off'};
if(!V){$('say').hidden=$('hear').hidden=$('khear').hidden=true}
$('say').onclick=()=>{S.say=!S.say;sayUI();keep();clearTimeout(later);if(S.say)S.g===K?talk('Voice on.'):speak();else{V.cancel();face.classList.remove('talk')}};
$('hear').onclick=speak;$('khear').onclick=()=>{const t=$('sum').textContent.trim();talk((t.endsWith('=')?t+' ':'')+$('res').textContent)};
$('save').onclick=e=>{S.saved.unshift({t:L[S.i][1],a:$('out').textContent,s:$('steps').textContent});S.saved.length=Math.min(20,S.saved.length);list();keep();flash(e.target,'Saved')};
$('copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(`${L[S.i][1]}: ${$('out').textContent}\n${$('steps').textContent}${$('note').textContent?'\n'+$('note').textContent:''}`);flash(b,'Copied')}catch{flash(b,'Can’t copy')}};
$('slist').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.saved.splice(+b.dataset.i,1);list();keep()};
// Share sends the public link. From the private address or the saved file it sends PUBLIC; change that line when the link changes.
const PUBLIC='https://sircarlboutique.com/calculator/';
const NOTE='Try this Sir Carl Business Calculator: tips, taxes, profit and more. Save it to your phone like an app. iPhone: open it in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the three dots, then Add to Home screen.';
const link=/^https:$/.test(location.protocol)&&!/\.ts\.net$|^localhost$|^[\d.]+$/.test(location.hostname)?location.origin+location.pathname:PUBLIC;
$('share').onclick=async()=>{const t=$('sharet'),say=x=>{t.textContent=x;setTimeout(()=>t.textContent='Share',2500)};
  if(navigator.share){try{await navigator.share({title:'Sir Carl Business Calculator',text:NOTE,url:link});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(NOTE+' '+link);say('Copied')}catch{say('Can’t share here')}};
$('help').hidden=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
$('help').onclick=()=>{const h=$('how');h.hidden=!h.hidden;$('help').setAttribute('aria-expanded',!h.hidden)};
sayUI();list();show();ready=true;
}

// Works without internet after the first visit.
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
