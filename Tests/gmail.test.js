const mockSendMail=jest.fn()
jest.mock('nodemailer',()=>({createTransport:jest.fn(()=>({sendMail:mockSendMail}))}))
const sendemail=require('../utils/gmail')
const {escapehtml}=require('../utils/gmail')

describe('sendemail',()=>{
  beforeAll(()=>{
    jest.spyOn(console,'log').mockImplementation(()=>{})
  })

  test('sends the welcome email to the user',async ()=>{
    mockSendMail.mockResolvedValue({})
    await sendemail('rohan@test.com','rohan')
    expect(mockSendMail).toHaveBeenCalledWith(expect.objectContaining({
      to:'rohan@test.com',
      subject:'ACCOUNT CREATION',
    }))
    expect(mockSendMail.mock.calls[0][0].text).toContain('rohan')
  })

  test('reuses a single transporter',async ()=>{
    mockSendMail.mockResolvedValue({})
    //load a fresh copy of the module so the cached transporter starts empty
    let freshsend,freshnodemailer
    jest.isolateModules(()=>{
      freshnodemailer=require('nodemailer')
      freshsend=require('../utils/gmail')
    })
    await freshsend('a@test.com','a')
    await freshsend('b@test.com','b')
    expect(freshnodemailer.createTransport).toHaveBeenCalledTimes(1)
    expect(freshnodemailer.createTransport).toHaveBeenCalledWith(expect.objectContaining({service:'gmail'}))
  })

  test('escapes HTML in the username',async ()=>{
    mockSendMail.mockResolvedValue({})
    await sendemail('x@test.com','<img src=x onerror=alert(1)>')
    expect(mockSendMail.mock.calls[0][0].html).not.toContain('<img')
    expect(mockSendMail.mock.calls[0][0].html).toContain('&lt;img')
  })

  test('rejects when sending fails so the caller can handle it',async ()=>{
    mockSendMail.mockRejectedValue(new Error('smtp down'))
    await expect(sendemail('x@test.com','x')).rejects.toThrow('smtp down')
  })

  test('escapehtml handles all special characters',()=>{
    expect(escapehtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;')
  })
})
