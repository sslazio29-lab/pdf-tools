import { describe, expect, it } from 'vitest'
import { parsePageRange } from './splitPdf'

describe('parsePageRange', () => {
  it.each([
    ['1-3,5', [1, 2, 3, 5]],
    [' 2 , 4 - 5 ', [2, 4, 5]],
    ['3-1', [1, 2, 3]],
    ['5,1,1-2', [1, 2, 5]],
    ['0,9-12,99', [9, 10]],
    ['', []],
    ['1,,2,', [1, 2]],
  ])('「%s」を解釈する', (input, expected) => {
    expect(parsePageRange(input, 10)).toEqual(expected)
  })

  it.each(['abc', '1-', '-3', '1-2-3', '1.5'])('不正な「%s」はエラーにする', (input) => {
    expect(() => parsePageRange(input, 10)).toThrow('正しいページ指定ではありません')
  })
})
