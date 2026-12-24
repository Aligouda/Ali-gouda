// A lesson is a list of scenes. Write a new video by writing a new Lesson; no component needs to change.
// In any headline, *stars* put the yellow highlighter on a phrase.
type Timed = {dur: number}; // seconds
export type Scene = Timed &
  (
    | {type: 'question'; text: string}
    | {type: 'points'; title: string; points: {text: string; at?: number}[]}
    // aspect = image width / height. Box x, y, w, h are percentages of the image.
    | {type: 'image'; title: string; src: string; aspect: number; credit?: string;
        boxes: {x: number; y: number; w: number; h: number; label: string; side?: 'top' | 'bottom'; at?: number}[]}
    | {type: 'equation'; title: string; lines: string[]; result: string}
    // The instructor fills the screen. Without src, a stand-in is drawn.
    | {type: 'speaker'; src?: string; startFrom?: number; name: string; role: string}
    | {type: 'takeaway'; text: string}
    | {type: 'outro'; text: string; handle?: string}
  );
export type Lesson = {
  course: string;
  audio?: string; // voice-over file in public/
  scenes: Scene[];
};

export const SAMPLE: Lesson = {
  course: 'CompTIA A+ Core 1',
  scenes: [
    {type: 'question', dur: 3.5, text: 'ليه الماذربورد *أهم قطعة* في الكمبيوتر؟'},
    {type: 'speaker', dur: 3.5, name: 'اسم المدرس', role: 'المادة أو التخصص'},
    {type: 'points', dur: 6, title: 'الماذربورد بتعمل إيه؟', points: [
      {text: 'بتوصّل كل القطع ببعض'},
      {text: 'بتوزّع الكهرباء على المكوّنات'},
      {text: 'بتحدد أنهي CPU ورامات تركب'},
    ]},
    {type: 'image', dur: 6.5, title: 'أهم أجزاء الماذربورد', src: 'sample-board.svg', aspect: 1, boxes: [
      {x: 27, y: 20, w: 27, h: 27, label: 'CPU Socket'},
      {x: 63, y: 10, w: 24, h: 47, label: 'RAM Slots'},
      {x: 8, y: 63, w: 48, h: 7, label: 'PCIe x16'},
      {x: 66, y: 74, w: 13, h: 13, label: 'CMOS Battery'},
    ]},
    {type: 'equation', dur: 5, title: 'سرعة رامات DDR5-4800', lines: ['4800 MT/s × 8 Bytes = 38,400 MB/s', '38,400 ÷ 1000 = 38.4 GB/s'], result: '38.4 GB/s'},
    {type: 'takeaway', dur: 4.5, text: 'أي قطعتين عايزين *يتكلموا مع بعض*، الماذربورد هي الطريق'},
    {type: 'outro', dur: 3, text: 'كمّل باقي الدرس معانا'},
  ],
};
