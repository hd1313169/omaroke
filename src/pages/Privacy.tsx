import { Block, Bullets, Card, Note, SectionTitle, Stack } from '../ui/kit';

/* 隱私說明（2026-11-29 Ryan 要求）。內容要和實際做法一致：改了資料處理方式時這頁也要一起改。 */
export default function Privacy() {
  return (
    <Stack gap={16}>
      <SectionTitle>隱私說明</SectionTitle>

      <Card>
        <Stack gap={12}>
          <Block title="鏡頭" first>
            <Bullets items={[
              '掃描卡片時才會請你允許使用鏡頭，離開掃描頁就會關閉。',
              '鏡頭畫面只在你的手機上辨識卡名（瀏覽器裡執行的文字辨識），不會上傳到任何伺服器，也不會錄影、拍照或儲存。',
              '你可以隨時在瀏覽器設定中收回鏡頭權限；不開鏡頭也能用「查卡」手動查詢。',
            ]} />
          </Block>
          <Block title="存在手機上的資料">
            <Bullets items={[
              '你選的規則（基本／玄人）存在瀏覽器的 localStorage，下次打開不用再選。',
              'ごいた計分器的分數紀錄也存在 localStorage，按「重新開始」就會清掉。',
              '第一次掃描時會下載文字辨識用的日文語言檔，由瀏覽器快取起來，之後開啟比較快。',
              '這些資料都只在你的裝置上，清除瀏覽器網站資料就會刪掉。',
            ]} />
          </Block>
          <Block title="我們不做的事">
            <Bullets items={[
              '沒有會員、不需要登入，不蒐集姓名、信箱等個人資料。',
              '沒有廣告、沒有分析或追蹤工具，不記錄你查了哪些卡（這是身分隱藏遊戲，查詢紀錄也不該留下）。',
              '本站是純靜態網站，沒有自己的後端伺服器。',
            ]} />
          </Block>
          <Block title="第三方服務">
            <Bullets items={[
              '網站放在 GitHub Pages。GitHub 可能為了安全與維運記錄基本連線資料（例如 IP 位址），詳見 GitHub 的隱私權聲明。',
              '字型由 Google Fonts 提供，載入字型時你的瀏覽器會連到 Google 的伺服器。',
            ]} />
          </Block>
        </Stack>
      </Card>

      <Note>有任何問題，請用頁尾的聯絡信箱來信。</Note>
    </Stack>
  );
}
