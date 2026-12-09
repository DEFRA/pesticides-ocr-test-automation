import { Page } from '#page-objects/page'

class PesticidesOcrHomePage extends Page {
  get homeHeading() {
    return this.page.getByRole('heading', {
      name: 'Register work involving pesticides',
      level: 1
    })
  }

  get subHeading1() {
    return this.page.getByRole('heading', {
      name: 'Who must register',
      level: 2
    })
  }

  get subHeading() {
    return this.page.getByRole('heading', {
      name: 'Before you start',
      level: 2
    })
  }

  get guidanceLink() {
    return this.page.getByRole('link', {
      name: 'Read the guidance on plant protection products (PPPs)'
    })
  }

  get needHelpHeading() {
    return this.page.getByRole('heading', {
      name: 'Need help?',
      level: 2
    })
  }

  get helplineEmailLink() {
    return this.page.getByRole('link', {
      name: 'defra.helpline@defra.gov.uk'
    })
  }

  get helplineCallText() {
    return this.page.getByText('call the helpline: 03459 33 55 77')
  }

  get callChargesLink() {
    return this.page.getByRole('link', {
      name: 'Find out about call charges'
    })
  }

  get complaintsProcedureLink() {
    return this.page.getByRole('link', {
      name: 'follow the complaints procedure'
    })
  }

  get startButton() {
    return this.page.getByRole('button', {
      name: 'Start now'
    })
  }

  open() {
    return super.open('/')
  }
}

export { PesticidesOcrHomePage }
