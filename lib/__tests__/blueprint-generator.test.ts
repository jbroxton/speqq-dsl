import { generateBlueprintSpec, generateScreensYamlFromPrompt } from '@/lib/blueprint-generator'

describe('Blueprint generator', () => {
  test('music app blueprint has Home/Browse/Player flows', () => {
    const spec = generateBlueprintSpec('Make me a music app')
    const pageTitles = spec.pages.map(p => p.title)
    expect(pageTitles).toEqual(expect.arrayContaining(['Home', 'Browse', 'Player']))

    const home = spec.pages.find(p => p.title === 'Home')!
    const homeBtns = home.components.filter(c => c.type === 'button').map((b: any) => b.label)
    expect(homeBtns).toEqual(expect.arrayContaining(['Browse', 'Search', 'Library']))

    const browse = spec.pages.find(p => p.title === 'Browse')!
    const hasOpenAlbum = (browse.components as any[]).some(c => c.type === 'button' && c.label === 'Open Album' && c.action === 'nav:player')
    expect(hasOpenAlbum).toBe(true)
  })

  test('auth blueprint includes Login and Home with nav', () => {
    const spec = generateBlueprintSpec('Add a sign in journey')
    const titles = spec.pages.map(p => p.title)
    expect(titles).toEqual(expect.arrayContaining(['Login', 'Home']))
    const login = spec.pages.find(p => p.title === 'Login')!
    const hasSignIn = (login.components as any[]).some(c => c.type === 'button' && c.label === 'Sign In')
    expect(hasSignIn).toBe(true)
  })

  test('generic blueprint creates two pages with next/back', () => {
    const spec = generateBlueprintSpec('simple app')
    expect(spec.pages.length).toBeGreaterThanOrEqual(2)
    const second = spec.pages.find(p => p.title === 'Second')!
    const hasBack = (second.components as any[]).some(c => c.type === 'button' && c.label === 'Back')
    expect(hasBack).toBe(true)
  })

  test('notes app blueprint provides Notes list and Add/Save flow', () => {
    const spec = generateBlueprintSpec('Create a notes app for quick notes')
    const titles = spec.pages.map(p => p.title)
    expect(titles).toEqual(expect.arrayContaining(['Notes', 'AddNote']))
    const notes = spec.pages.find(p => p.title === 'Notes')!
    const hasAdd = (notes.components as any[]).some(c => c.type === 'button' && c.label === 'Add Note' && c.action === 'nav:addnote')
    expect(hasAdd).toBe(true)
    const add = spec.pages.find(p => p.title === 'AddNote')!
    const fields = add.components.filter(c => c.type === 'textInput').map((f: any) => f.label)
    expect(fields).toEqual(expect.arrayContaining(['Title', 'Content']))
    const hasSave = (add.components as any[]).some(c => c.type === 'button' && c.label === 'Save' && c.action === 'submit')
    expect(hasSave).toBe(true)
  })

  test('travel app blueprint has Search → Results → Booking → Confirmation', () => {
    const spec = generateBlueprintSpec('Build a travel app with flights')
    const titles = spec.pages.map(p => p.title)
    expect(titles).toEqual(expect.arrayContaining(['Search', 'Results', 'Booking', 'Confirmation']))
    const search = spec.pages.find(p => p.title === 'Search')!
    const searchInputs = search.components.filter(c => c.type === 'textInput').map((f: any) => f.label)
    expect(searchInputs).toEqual(expect.arrayContaining(['From', 'To', 'Dates']))
    const results = spec.pages.find(p => p.title === 'Results')!
    const hasSelect = (results.components as any[]).some(c => c.type === 'button' && c.label === 'Select Flight' && c.action === 'nav:booking')
    expect(hasSelect).toBe(true)
    const booking = spec.pages.find(p => p.title === 'Booking')!
    const confirmBtn = (booking.components as any[]).some(c => c.type === 'button' && c.label === 'Reserve' && c.action === 'nav:confirmation')
    expect(confirmBtn).toBe(true)
  })

  test('reservations app blueprint: Search → Availability → Reserve → Confirmation', () => {
    const spec = generateBlueprintSpec('Restaurant reservations app')
    const titles = spec.pages.map(p => p.title)
    expect(titles).toEqual(expect.arrayContaining(['Search', 'Availability', 'Reserve', 'Confirmation']))
    const search = spec.pages.find(p => p.title === 'Search')!
    const hasFind = (search.components as any[]).some(c => c.type === 'button' && c.label === 'Find Table' && c.action === 'submit')
    expect(hasFind).toBe(true)
    const avail = spec.pages.find(p => p.title === 'Availability')!
    const hasSelectTime = (avail.components as any[]).some(c => c.type === 'button' && c.label === 'Select Time' && c.action === 'nav:reserve')
    expect(hasSelectTime).toBe(true)
    const reserve = spec.pages.find(p => p.title === 'Reserve')!
    const hasConfirm = (reserve.components as any[]).some(c => c.type === 'button' && c.label === 'Confirm' && c.action === 'nav:confirmation')
    expect(hasConfirm).toBe(true)
  })

  test('alarm app blueprint: Alarms list with Add and Toggle, AddAlarm with Save', () => {
    const spec = generateBlueprintSpec('Build an alarm app like a clock')
    const titles = spec.pages.map(p => p.title)
    expect(titles).toEqual(expect.arrayContaining(['Alarms', 'AddAlarm']))
    const alarms = spec.pages.find(p => p.title === 'Alarms')!
    const hasAdd = (alarms.components as any[]).some(c => c.type === 'button' && c.label === 'Add Alarm' && c.action === 'nav:addalarm')
    expect(hasAdd).toBe(true)
    const addAlarm = spec.pages.find(p => p.title === 'AddAlarm')!
    const inputs = addAlarm.components.filter(c => c.type === 'textInput').map((f: any) => f.label)
    expect(inputs).toEqual(expect.arrayContaining(['Time', 'Label']))
    const hasSave = (addAlarm.components as any[]).some(c => c.type === 'button' && c.label === 'Save' && c.action === 'submit')
    expect(hasSave).toBe(true)
  })

  test('screens YAML generation from prompt includes expected pages', () => {
    const yaml = generateScreensYamlFromPrompt('notes app')
    expect(yaml).toMatch(/Screens:/)
    expect(yaml).toMatch(/Notes:/)
    expect(yaml).toMatch(/AddNote:/)
  })
})
