const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { buildImpositionPlan } = require('../js/imposition.js');
describe('Booklet imposition plan', () => {
  it('pads page counts and lists blank pages', () => {
    for (const count of [1,2,3,4,5,7,8,9,16,32,100]) {
      const p=buildImpositionPlan(count,'rtl','both'), padded=Math.ceil(count/4)*4;
      assert.equal(p.paddedPageCount,padded);assert.equal(p.sheetCount,padded/4);assert.equal(p.blankPages,padded-count);
      assert.deepEqual(p.blankPageNumbers,Array.from({length:padded-count},(_,i)=>count+i+1));
    }
  });
  it('preserves the existing RTL order', () => {
    const p=buildImpositionPlan(8,'rtl','both');
    assert.deepEqual(p.sides.map(x=>x.pages),[[1,8],[7,2],[3,6],[5,4]]);
  });
  it('preserves the existing LTR order', () => {
    const p=buildImpositionPlan(8,'ltr','both');
    assert.deepEqual(p.sides.map(x=>x.pages),[[1,8],[2,7],[3,6],[4,5]]);
  });
  it('returns only the selected side type', () => {
    const f=buildImpositionPlan(8,'rtl','fronts'),b=buildImpositionPlan(8,'rtl','backs');
    assert.deepEqual(f.sides.map(x=>x.side),['front','front']);assert.deepEqual(b.sides.map(x=>x.side),['back','back']);
    assert.deepEqual(f.sides.map(x=>x.sheetNumber),[1,2]);assert.deepEqual(b.sides.map(x=>x.sheetNumber),[1,2]);
  });
  it('marks blank positions', () => {
    const p=buildImpositionPlan(5,'rtl','both');
    assert.deepEqual(p.sides.flatMap(x=>x.slots).filter(x=>x.isBlank).map(x=>x.pageNumber).sort((a,b)=>a-b),[6,7,8]);
  });
  it('rejects invalid options', () => {
    for(const n of [0,-1,1.5,NaN,Infinity])assert.throws(()=>buildImpositionPlan(n,'rtl','both'),TypeError);
    assert.throws(()=>buildImpositionPlan(4,'bad','both'),TypeError);assert.throws(()=>buildImpositionPlan(4,'rtl','bad'),TypeError);
  });
});
