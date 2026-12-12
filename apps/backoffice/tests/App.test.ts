import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'

describe('App', () => {
  it('affiche la coquille d\'administration', () => {
    const wrapper = mount(App)

    expect(wrapper.find('h1').text()).toBe('Administration')
  })
})
