(function (root) {
  'use strict';
  function buildImpositionPlan(pageCount, binding, mode) {
    const total = Number(pageCount);
    const direction = binding || 'rtl';
    const printMode = mode || 'both';
    if (!Number.isInteger(total) || total < 1) throw new TypeError('מספר העמודים חייב להיות מספר שלם וחיובי');
    if (direction !== 'rtl' && direction !== 'ltr') throw new TypeError('כיוון הכריכה אינו תקין');
    if (!['both', 'fronts', 'backs'].includes(printMode)) throw new TypeError('מצב ההדפסה אינו תקין');
    const padded = Math.ceil(total / 4) * 4, sheetCount = padded / 4, sides = [];
    for (let sheetIndex = 0; sheetIndex < sheetCount; sheetIndex++) {
      const low = sheetIndex * 2 + 1, high = padded - sheetIndex * 2;
      const frontPages = [low, high];
      const backPages = direction === 'rtl' ? [high - 1, low + 1] : [low + 1, high - 1];
      if (printMode === 'both' || printMode === 'fronts') sides.push({
        index:sides.length,sheetIndex,sheetNumber:sheetIndex+1,side:'front',pages:frontPages,
        slots:frontPages.map((pageNumber,slot)=>({slot,pageNumber,isBlank:pageNumber>total}))
      });
      if (printMode === 'both' || printMode === 'backs') sides.push({
        index:sides.length,sheetIndex,sheetNumber:sheetIndex+1,side:'back',pages:backPages,
        slots:backPages.map((pageNumber,slot)=>({slot,pageNumber,isBlank:pageNumber>total}))
      });
    }
    const blankPageNumbers=[];
    for(let page=total+1;page<=padded;page++)blankPageNumbers.push(page);
    return {version:1,binding:direction,printMode,originalPageCount:total,paddedPageCount:padded,
      sheetCount,blankPages:padded-total,blankPageNumbers,sides};
  }
  const api={buildImpositionPlan,calculateImposition:buildImpositionPlan};
  if(root)root.BookletImposition=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:null);
