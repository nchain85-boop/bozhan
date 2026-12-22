/* Everything sold, and every word on the site. Prices are in whole pounds and yuan. */
const GLAZES = {
  celadon: { zh: '青瓷', en: 'Celadon', metal: { zh: '少量铁', en: 'A little iron' }, note: { zh: '釉里只有一点点铁。窑里缺氧时，铁从黄变成青。', en: 'Just a trace of iron. Starved of air in the kiln, it turns from yellow to green.' }, extra: { gbp: 0, cny: 0 } },
  tenmoku: { zh: '天目', en: 'Tenmoku', metal: { zh: '大量铁', en: 'A lot of iron' }, note: { zh: '同样是铁，多加几倍就成了黑色。釉薄的口沿会露出锈红。', en: 'The same iron, several times over, goes black. It breaks to rust where the glaze runs thin.' }, extra: { gbp: 0, cny: 0 } },
  cobalt: { zh: '霁蓝', en: 'Cobalt', metal: { zh: '钴', en: 'Cobalt' }, note: { zh: '钴的颜色最稳，出窑几乎每次都一样蓝。', en: 'The steadiest of the four. It comes out of the kiln blue almost every time.' }, extra: { gbp: 0, cny: 0 } },
  copper: { zh: '铜红', en: 'Copper red', metal: { zh: '铜', en: 'Copper' }, note: { zh: '最难烧的一种。火候差一点，红色就会褪成灰白。', en: 'The hardest to fire. Miss the moment and the red fades to grey.' }, extra: { gbp: 6, cny: 50 } }
};
/* span: how many decimetres wide the photo is, used to show pots at true relative size */
const POTS = {
  cup: { zh: '茶杯', en: 'Tea cup', gbp: 24, cny: 198, h: 74, d: 95, ml: 260, g: 230, span: 1.54, use: { zh: '一手刚好握住，喝茶喝咖啡都合适。', en: 'Fits one hand. Good for tea, and just as good for coffee.' } },
  pourer: { zh: '匀杯', en: 'Pouring jug', gbp: 36, cny: 298, h: 90, d: 102, ml: 420, g: 310, span: 1.8, use: { zh: '泡好的茶先倒进来，每一杯浓淡就一样了。', en: 'Pour the brewed tea in here first, so every cup is the same strength.' } },
  jar: { zh: '茶叶罐', en: 'Tea caddy', gbp: 52, cny: 438, h: 133, d: 114, ml: 600, g: 560, span: 2.52, use: { zh: '盖子扣进罐口，放得下大约一百克散茶。', en: 'The lid sits inside the neck. Holds about 100g of loose tea.' } },
  bowl: { zh: '面碗', en: 'Noodle bowl', gbp: 34, cny: 288, h: 74, d: 180, ml: 850, g: 540, span: 2.31, use: { zh: '碗口宽，一碗汤面加两样浇头也不挤。', en: 'Wide enough for soup, noodles and two toppings.' } },
  plate: { zh: '浅盘', en: 'Supper plate', gbp: 32, cny: 268, h: 21, d: 234, ml: 0, g: 620, span: 2.78, use: { zh: '边沿微微上翘，带点汤汁的菜也能放。', en: 'The edge lifts slightly, so a little sauce stays put.' } },
  vase: { zh: '花瓶', en: 'Bud vase', gbp: 46, cny: 388, h: 160, d: 108, ml: 480, g: 430, span: 2.88, use: { zh: '瓶口很细，一枝花就够了。', en: 'A narrow neck, made for a single stem.' } }
};
const STOCK = {
  'cup-celadon': 8, 'cup-tenmoku': 5, 'cup-cobalt': 6, 'cup-copper': 2,
  'pourer-celadon': 3, 'pourer-tenmoku': 4, 'pourer-cobalt': 1, 'pourer-copper': 2,
  'jar-celadon': 2, 'jar-tenmoku': 3, 'jar-cobalt': 4, 'jar-copper': 1,
  'bowl-celadon': 6, 'bowl-tenmoku': 7, 'bowl-cobalt': 5, 'bowl-copper': 3,
  'plate-celadon': 4, 'plate-tenmoku': 6, 'plate-cobalt': 5, 'plate-copper': 0,
  'vase-celadon': 3, 'vase-tenmoku': 2, 'vase-cobalt': 4, 'vase-copper': 2
};
const SHIPPING = {
  uk: { zh: '英国', en: 'United Kingdom', gbp: 5, cny: 45, freeGbp: 80, freeCny: 700, days: { zh: '2至4个工作日', en: '2 to 4 working days' } },
  cn: { zh: '中国大陆', en: 'Mainland China', gbp: 3, cny: 25, freeGbp: 70, freeCny: 600, days: { zh: '3至5天', en: '3 to 5 days' } },
  other: { zh: '其他国家或地区', en: 'Somewhere else', gbp: 18, cny: 160, freeGbp: Infinity, freeCny: Infinity, days: { zh: '7至14个工作日', en: '7 to 14 working days' } }
};
const TEXT = {
  title: { zh: '泊盏 Bozhan 陶瓷', en: 'Bozhan ceramics' },
  concept: { zh: '概念作品：泊盏是虚构的品牌，下单不会收款，也不会发货。', en: 'Concept site: Bozhan is an invented brand. Orders take no money and nothing is sent.' },
  skip: { zh: '跳到正文', en: 'Skip to content' },
  hero: { zh: '先选釉，再选器', en: 'Choose a glaze, then a pot' },
  heroSub: { zh: '六种器形，四种釉色，都可以手机下单。', en: 'Six shapes in four glazes, ready to order from your phone.' },
  rack: { zh: '选一块釉色试片', en: 'Pick a test tile' },
  shelf: { zh: '六件器物', en: 'Six pieces' },
  shelfIn: { zh: '现在是', en: 'Showing in' },
  scale: { zh: '按真实大小的比例摆放。茶杯高7.4厘米，花瓶高16厘米。', en: 'Shown at their true relative sizes. The cup stands 7.4cm tall, the vase 16cm.' },
  science: { zh: '三种金属，四种颜色', en: 'Three metals, four colours' },
  delivery: { zh: '寄送与退换', en: 'Delivery and returns' },
  deliveryP: { zh: '英国境内5英镑，满80英镑免运费。中国大陆25元，满600元免运费。其他地方160元。', en: 'UK delivery is £5, or free over £80. Mainland China is £3, or free over £70. Everywhere else is £18.' },
  returnsP: { zh: '收到后30天内可以退换。路上碎了，拍张照片，我们补寄一件。', en: 'Return anything within 30 days. If a piece breaks on the way, send a photo and we replace it.' },
  careP: { zh: '高温炻器，可以进洗碗机和微波炉。底足没有上釉，放在木桌上请垫一下。', en: 'High-fired stoneware, safe in the dishwasher and microwave. The foot is bare clay, so use a mat on soft wood.' },
  basket: { zh: '购物篮', en: 'Basket' },
  close: { zh: '关闭', en: 'Close' },
  empty: { zh: '购物篮还是空的。', en: 'Your basket is empty.' },
  browse: { zh: '去看看器物', en: 'See the pots' },
  add: { zh: '放进购物篮', en: 'Add to basket' },
  added: { zh: '已放进购物篮', en: 'Added to basket' },
  sold: { zh: '已售完', en: 'Sold out' },
  soldTry: { zh: '这个釉色售完了，可以换一种釉看看。', en: 'Sold out in this glaze. Try another.' },
  left: { zh: '还有{n}件', en: '{n} in stock' },
  last: { zh: '最后1件', en: 'Last one' },
  maxed: { zh: '库存只有{n}件，都在你的购物篮里了。', en: 'We only have {n}, and they are all in your basket.' },
  qty: { zh: '数量', en: 'Quantity' }, less: { zh: '减一件', en: 'One fewer' }, more: { zh: '加一件', en: 'One more' },
  remove: { zh: '移除', en: 'Remove' }, undo: { zh: '撤销', en: 'Undo' }, removed: { zh: '已移除', en: 'Removed' },
  height: { zh: '高', en: 'Height' }, width: { zh: '口径', en: 'Width' }, holds: { zh: '容量', en: 'Holds' }, weight: { zh: '重量', en: 'Weight' },
  back: { zh: '返回全部器物', en: 'All six pieces' }, glaze: { zh: '釉色', en: 'Glaze' },
  others: { zh: '同一种釉', en: 'More in this glaze' },
  extraNote: { zh: '铜红成品率低，每件多50元。', en: 'Copper red often fails in the kiln, so each piece is £6 more.' },
  subtotal: { zh: '小计', en: 'Subtotal' }, ship: { zh: '运费', en: 'Delivery' }, free: { zh: '免运费', en: 'Free' }, total: { zh: '合计', en: 'Total' },
  toCheckout: { zh: '去结账', en: 'Check out' }, checkout: { zh: '结账', en: 'Checkout' },
  where: { zh: '寄到哪里', en: 'Where to send it' }, region: { zh: '国家或地区', en: 'Country or region' },
  name: { zh: '姓名', en: 'Full name' }, email: { zh: '电子邮箱', en: 'Email' }, phone: { zh: '手机号', en: 'Phone number' }, phoneHelp: { zh: '给快递员联系用', en: 'For the courier' },
  country: { zh: '哪个国家或地区', en: 'Which country' }, address: { zh: '详细地址', en: 'Address' }, city: { zh: '城市', en: 'Town or city' }, post: { zh: '邮编', en: 'Postcode' },
  pay: { zh: '付款测试', en: 'Test payment' },
  payHelp: { zh: '这里不用填银行卡。选一种结果，看看顾客会看到什么。', en: 'No card needed. Choose a result to see what a customer would see.' },
  payOk: { zh: '付款成功', en: 'Payment goes through' }, payNo: { zh: '付款被拒', en: 'Payment is declined' },
  place: { zh: '提交测试订单', en: 'Place test order' }, placing: { zh: '正在提交', en: 'Placing order' },
  declined: { zh: '付款被拒，没有扣款。填好的内容都还在，换一种付款方式再试。', en: 'The payment was declined and no money was taken. Your details are still here, so try again.' },
  fix: { zh: '还有{n}处需要修改', en: 'Please fix {n} of the boxes below' }, fix1: { zh: '还有1处需要修改', en: 'Please fix 1 box below' },
  eName: { zh: '请填写收件人姓名', en: 'Enter the name for the parcel' }, eEmail: { zh: '请填写完整邮箱，例如 name@example.com', en: 'Enter a full email, like name@example.com' },
  ePhone: { zh: '请填写11位手机号', en: 'Enter an 11-digit mobile number' }, eCountry: { zh: '请填写国家或地区', en: 'Enter the country' }, eAddress: { zh: '请填写街道和门牌号', en: 'Enter the street and house number' }, eCity: { zh: '请填写城市', en: 'Enter the town or city' },
  ePost: { zh: '请填写有效邮编', en: 'Enter a full postcode' }, ePostUk: { zh: '请填写英国邮编，例如 PR1 2AB', en: 'Enter a UK postcode, like PR1 2AB' }, ePostCn: { zh: '请填写6位邮编', en: 'Enter a 6-digit postcode' },
  thanks: { zh: '订单收到了', en: 'Order received' }, orderNo: { zh: '测试订单号', en: 'Test order number' },
  thanksP: { zh: '真的店会发确认邮件到{e}，预计{d}送到。这是演示，所以没有收款，也不会寄出。', en: 'A real shop would now email {e} and deliver in {d}. This is a demo, so nothing was charged and nothing will be sent.' },
  again: { zh: '继续逛', en: 'Keep looking' }, reset: { zh: '重置演示', en: 'Reset the demo' }, resetDone: { zh: '库存和购物篮已重置', en: 'Stock and basket are reset' },
  credit: { zh: '概念作品。设计与开发：Tidewright。器物图片为三维渲染，不是实物照片。', en: 'A concept by Tidewright. The pots are 3D renders, not photographs.' },
  images: { zh: '器物为三维渲染图', en: 'Pots are 3D renders' }, lang: { zh: 'English', en: '中文' }, currency: { zh: '货币', en: 'Currency' }
};
