let sum=require('../sum')

describe('SUM TEST SUITE',()=>{
    test('SUM OF 2 NUMBERS',()=>{
    expect(sum(2,5)).toBe(7)
    })
    test('SUM OF 2 NUMBERS',()=>{
    expect(sum(0,0)).toBe(0)
    })
    test('SUM OF 2 NUMBERS',()=>{
    expect(sum(-1,-1)).toBe(-2)
    })

})

