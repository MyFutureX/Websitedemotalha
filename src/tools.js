// Match provider names, not task titles: imported exam sources often include a product name.
const providers=[
 [/^my\s*future\s*(?:doc|x)\b/i,'MyFutureDoc','myfuturedoc.svg'],
 [/^khan\b/i,'Khan Academy','khan.png'],
 [/^kaplan\b/i,'Kaplan','kaplan.png'],
 [/^(?:the )?princeton review\b/i,'The Princeton Review','princeton.png'],
 [/^uworld\b/i,'UWorld','uworld.png'],
 [/^aamc\b/i,'AAMC','aamc.png'],
 [/^jack westin\b/i,'Jack Westin','jack-westin.png'],
 [/^blueprint\b/i,'Blueprint','blueprint.png'],
 [/^altius\b/i,'Altius','altius.png'],
 [/^anki\b/i,'Anki','anki.png'],
];
export function toolFor(type,source=''){
 const value=source?.trim()??'';
 const provider=providers.find(([pattern])=>pattern.test(value));
 if(provider)return {name:provider[1],asset:provider[2]};
 if(!value&&type==='Flashcards')return {name:'MyFutureDoc',asset:'myfuturedoc.svg'};
 return {name:value|| (type==='Test day'?'MCAT':'Your resource')};
}
