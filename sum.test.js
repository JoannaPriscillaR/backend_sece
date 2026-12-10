let sum=require('./sum')
test('sum of the 2 numbers',()=>{
    expect(sum(2,5)).toBe(7)
})
test('sum of the 2 numbers',()=>{
    expect(sum(-2,5)).toBe(3)
})
test('sum of the 2 numbers',()=>{
    expect(sum(0,0)).toBe(0)
})
