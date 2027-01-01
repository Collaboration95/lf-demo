export function fill(line, values) {
  return line.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

// A line may change length independently of its neighbours. Scale its type,
// never its box, so other elements on the same wall stay in place.
export function fit(section, selector='h1,.fit,.clock,.tally,.tape div>*') {
  for (const el of section.querySelectorAll(selector)) {
    el.style.fontSize='';
    if (el.scrollWidth <= el.clientWidth+1) continue;
    const size=parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize=(size*el.clientWidth/el.scrollWidth*.995/section.clientWidth*100)+'cqw';
  }
}

export function lettering(section, style, html){
  const el=document.createElement('div');
  el.className=style+' fit';
  el.innerHTML=html;
  section.append(el);
  return el;
}
