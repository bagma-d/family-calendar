export const state={
  me:null,          // id текущего пользователя
  calendars:[],     // {id,name,owner_id}
  curCal:null,      // id активного календаря
  CATS:[],          // категории текущего календаря
  monthCache:{},    // 'YYYY-MM-DD' -> [events]
  view:{y:0,m:0},
  filters:new Set(),
  editKey:null, editId:null,
  dayKey:null,
  members:[],
  isCalAdmin:false,
  afterRender:null   // хук: что вызвать после каждой перерисовки (мобильный рендер)
};
