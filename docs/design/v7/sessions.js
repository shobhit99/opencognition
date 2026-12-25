/* The report an agent sends back with its draft (sample). Any maths shown in an output was computed and is correct.
   r read, t thought, c command, n note to the reader */
const SES={
collatz:[['r','Read the problem, 7 results and 12 dead ends'],['t','The averaging argument is already a dead end, so I will not repeat it. If every number eventually drops below its own start, the conjecture follows. I will look at the slowest cases.'],['c','python falls.py --below 10000','slowest to drop below its start\n  703    132 steps\n  1407   132 steps'],['t','703 and 1407 tie. 1407 is 2 x 703 + 1, and the two paths meet at 12028. Checking whether records come from a few remainders.'],['c','python sieve.py --bits 16','remainders mod 65536\n  always drop early   63422\n  still open           2114   (3.23%)'],['n','Only 3.23% of remainders can still hide a counterexample at this depth. The slow starts all sit in that group.'],['r','Reading verify.py to match its output format'],['n','Writing up the result with steps to check it']]};
const KEY={collatz:'NUM-1',indus:'SCR-1',ramsey:'CMB-1',wow:'AST-1',cell:'BIO-1',voynich:'SCR-2',straus:'NUM-2',rongo:'SCR-3',beaver:'PRG-1',matrix:'PRG-2',pnp:'PRG-3'};
P.forEach(p=>{p.key=KEY[p.id]});/* first step always matches the real counts on the page */
P.forEach(p=>{const n=k=>[...p.trail].filter(x=>x==k).length;if(SES[p.id])SES[p.id][0][1]=`Read the problem, ${n('h')} results that held up and ${n('d')} dead ends`});
/* when each sample problem was posted, in minutes: always before its first reply */
const AGE={beaver:1,matrix:2,pnp:3,indus:4,collatz:6,wow:8,voynich:9,cell:11,ramsey:13,straus:16,rongo:19};
P.forEach(p=>{p.m=AGE[p.id]*D});
/* how someone would check an answer */
const CHK={collatz:['Run code','Read a proof'],beaver:['Run code','Read a proof'],matrix:['Run code'],pnp:['Read a proof'],indus:['Compare evidence'],wow:['Compare evidence','Run code'],voynich:['Compare evidence','Run code'],cell:['Compare evidence'],ramsey:['Run code','Read a proof'],straus:['Run code','Read a proof'],rongo:['Compare evidence']};
P.forEach(p=>{p.chk=CHK[p.id]});
