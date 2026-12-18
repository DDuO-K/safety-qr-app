import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const EDU_ITEMS = [
  { code: "1", label: "1.고압실 내 작업" },
  { code: "2", label: "2.아세틸렌·가스용접" },
  { code: "3", label: "3.밀폐·습한장소 용접" },
  { code: "4", label: "4.폭발·인화성물질 취급" },
  { code: "5", label: "5.LP·수소가스 발생장치" },
  { code: "6", label: "6.화학설비 반응기·세척" },
  { code: "7", label: "7.화학설비 탱크 내 작업" },
  { code: "8", label: "8.호퍼·저장탱크 내부" },
  { code: "9", label: "9.건조설비 가열·건조" },
  { code: "10", label: "10.집재장치 조립·운반" },
  { code: "11", label: "11.동력 프레스(5대 이상)" },
  { code: "12", label: "12.목재가공기계(5대 이상)" },
  { code: "13", label: "13.운반·하역기계(5대 이상)" },
  { code: "14", label: "14.크레인·호이스트 작업" },
  { code: "15", label: "15.건설용 리프트·곤돌라" },
  { code: "16", label: "16.주물 및 단조 작업" },
  { code: "17", label: "17.75V 이상 정전·활선" },
  { code: "18", label: "18.콘크리트 파쇄기(2m이상)" },
  { code: "19", label: "19.지반 굴착(2m 이상)" },
  { code: "20", label: "20.흙막이 지보공·동바리" },
  { code: "21", label: "21.터널 굴착·거푸집" },
  { code: "22", label: "22.암석 굴착(2m 이상)" },
  { code: "23", label: "23.2m 이상 물건 적재·해체" },
  { code: "24", label: "24.선박 하역·이동 작업" },
  { code: "25", label: "25.거푸집 동바리 조립·해체" },
  { code: "26", label: "26.비계 조립·해체·변경" },
  { code: "27", label: "27.철골·금속부재(5m 이상)" },
  { code: "28", label: "28.목조건축 지붕·외벽(5m)" },
  { code: "29", label: "29.콘크리트 구조물 해체" },
  { code: "30", label: "30.타워크레인 설치·해체" },
  { code: "31", label: "31.보일러 설치·취급" },
  { code: "32", label: "32.압력용기 설치·취급" },
  { code: "33", label: "33.방사선 업무" },
  { code: "34", label: "34.밀폐공간 작업" },
  { code: "35", label: "35.허가·관리 유해물질" },
  { code: "37", label: "37.석면해체·제거작업" },
  { code: "38", label: "38.가연물 화재위험작업" },
  { code: "39", label: "39.타워크레인 신호업무" },
  { code: "특수", label: "특수형태근로종사자 교육" }
];
