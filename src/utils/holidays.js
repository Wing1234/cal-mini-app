/**
 * 节日表：公历固定节日 + 农历主要节日。
 * 法定节假日调休安排需联网公告，本地无法准确判断，这里只标识“节日当天”。
 */

import { solarToLunar } from './lunar.js'

/** 公历节日：key 为 `MM-DD` */
const SOLAR_FESTIVALS = {
  '01-01': '元旦',
  '02-14': '情人节',
  '03-08': '妇女节',
  '03-12': '植树节',
  '05-01': '劳动节',
  '05-04': '青年节',
  '06-01': '儿童节',
  '07-01': '建党节',
  '08-01': '建军节',
  '09-10': '教师节',
  '10-01': '国庆节',
  '12-25': '圣诞节'
}

/** 农历节日：key 为 `月-日`（闰月不过节） */
const LUNAR_FESTIVALS = {
  '1-1': '春节',
  '1-15': '元宵节',
  '5-5': '端午节',
  '7-7': '七夕',
  '8-15': '中秋节',
  '9-9': '重阳节',
  '12-8': '腊八节'
}

/** 是否为除夕：次日为农历正月初一 */
function isNewYearEve(year, month, day) {
  const next = new Date(year, month - 1, day + 1)
  const nl = solarToLunar(next.getFullYear(), next.getMonth() + 1, next.getDate())
  return !!nl && nl.month === 1 && nl.day === 1
}

const pad = (n) => String(n).padStart(2, '0')

/**
 * 返回某天的节日信息。农历与公历同日命中时优先传统农历节日。
 * @returns {{name:string,type:'solar'|'lunar'}|null}
 */
export function getFestival(year, month, day) {
  const lunar = solarToLunar(year, month, day)

  // 农历节日（闰月不标记节日）
  if (lunar && !lunar.isLeap) {
    // 除夕：次日是春节
    if (isNewYearEve(year, month, day)) {
      return { name: '除夕', type: 'lunar' }
    }
    const lunarKey = `${lunar.month}-${lunar.day}`
    if (LUNAR_FESTIVALS[lunarKey]) {
      return { name: LUNAR_FESTIVALS[lunarKey], type: 'lunar' }
    }
  }

  // 公历节日
  const solarKey = `${pad(month)}-${pad(day)}`
  if (SOLAR_FESTIVALS[solarKey]) {
    return { name: SOLAR_FESTIVALS[solarKey], type: 'solar' }
  }

  return null
}
