# ຫຼັກສູດສອນຂຽນໂປຣແກຣມສຳລັບຜູ້ເລີ່ມຕົ້ນ
## HTML • CSS • JavaScript

> ເອກະສານນີ້ອອກແບບເປັນໂຄງສ້າງສະໄລ້ (Slide) ເພື່ອນຳໄປສ້າງ PowerPoint
> ແຕ່ລະ "ສະໄລ້" ແມ່ນ 1 ໜ້າຈໍ — ຫົວຂໍ້ + ເນື້ອໃນສັ້ນໆ + ຕົວຢ່າງໂຄດ

---

## ພາບລວມຫຼັກສູດ

| ບົດ | ຫົວຂໍ້ | ເວລາແນະນຳ |
|-----|--------|------------|
| 1 | ແນະນຳ: ເວັບໄຊເຮັດວຽກແນວໃດ | 1.5 ຊົ່ວໂມງ |
| 2 | HTML ພື້ນຖານ | 2 ຊົ່ວໂມງ |
| 3 | HTML ຕໍ່: ຮູບພາບ, ລິ້ງ, ຕາຕະລາງ, ຟອມ | 2 ຊົ່ວໂມງ |
| 4 | CSS ພື້ນຖານ: Selector, ສີ, ຕົວອັກສອນ | 2 ຊົ່ວໂມງ |
| 5 | CSS Box Model | 2 ຊົ່ວໂມງ |
| 6 | CSS Layout: Flexbox | 2 ຊົ່ວໂມງ |
| 7 | Responsive Design | 2 ຊົ່ວໂມງ |
| 8 | JavaScript ພື້ນຖານ: ຕົວແປ ແລະ ຊະນິດຂໍ້ມູນ | 2 ຊົ່ວໂມງ |
| 9 | JavaScript: ເງື່ອນໄຂ, ວົງວຽນ, ຟັງຊັນ | 2.5 ຊົ່ວໂມງ |
| 10 | JavaScript + DOM: ເຮັດໃຫ້ເວັບໂຕ້ຕອບໄດ້ | 2.5 ຊົ່ວໂມງ |
| 11 | ໂປຣເຈັກທ້າຍຫຼັກສູດ | 3–4 ຊົ່ວໂມງ |

**ລວມ:** ປະມານ 24 ຊົ່ວໂມງ (ແນະນຳສອນ 8–12 ຄັ້ງ)

---
---

# ບົດທີ 1: ແນະນຳ — ເວັບໄຊເຮັດວຽກແນວໃດ

## ສະໄລ້ 1.1 — ຍິນດີຕ້ອນຮັບ
- ຫຼັກສູດນີ້ຈະສອນຫຍັງແດ່?
- ຮຽນຈົບແລ້ວເຮັດຫຍັງໄດ້? → ສ້າງເວັບໄຊຂອງຕົນເອງໄດ້
- ບໍ່ຈຳເປັນຕ້ອງມີພື້ນຖານມາກ່ອນ

## ສະໄລ້ 1.2 — ເວັບໄຊແມ່ນຫຍັງ?
- ເວັບໄຊ = ເອກະສານທີ່ເປີດເບິ່ງຜ່ານ Browser (Chrome, Firefox, Safari)
- ຕົວຢ່າງເວັບໄຊທີ່ໃຊ້ທຸກມື້: Facebook, Google, YouTube
- ທຸກເວັບໄຊລ້ວນສ້າງຈາກ 3 ຢ່າງ: **HTML + CSS + JavaScript**

## ສະໄລ້ 1.3 — ປຽບທຽບໃຫ້ເຫັນພາບ: ເຮືອນ 1 ຫຼັງ
- **HTML** = ໂຄງສ້າງເຮືອນ (ເສົາ, ຝາ, ປະຕູ, ປ່ອງຢ້ຽມ)
- **CSS** = ການຕົກແຕ່ງ (ສີທາ, ຜ້າມ່ານ, ເຟີນິເຈີ)
- **JavaScript** = ລະບົບໄຟຟ້າ (ກົດສະວິດແລ້ວໄຟຕິດ — ການໂຕ້ຕອບ)

## ສະໄລ້ 1.4 — Browser ເຮັດວຽກແນວໃດ?
1. ເຮົາພິມທີ່ຢູ່ເວັບ (URL) ເຊັ່ນ google.com
2. Browser ໄປຂໍຂໍ້ມູນຈາກ Server
3. Server ສົ່ງ HTML, CSS, JavaScript ກັບຄືນມາ
4. Browser ແປງເປັນໜ້າເວັບທີ່ເຮົາເຫັນ

## ສະໄລ້ 1.5 — ເຄື່ອງມືທີ່ຕ້ອງໃຊ້
- **VS Code** — ໂປຣແກຣມຂຽນໂຄດ (ດາວໂຫຼດຟຣີ: code.visualstudio.com)
- **Google Chrome** — Browser ສຳລັບເບິ່ງຜົນ
- ສ່ວນເສີມ (Extension) ແນະນຳໃນ VS Code:
  - Live Server — ເບິ່ງຜົນແບບສົດໆ
  - Prettier — ຈັດໂຄດໃຫ້ສວຍງາມ

## ສະໄລ້ 1.6 — ລົງມືປະຕິບັດ: ສ້າງໄຟລ໌ທຳອິດ
1. ສ້າງໂຟນເດີຊື່ `my-website`
2. ເປີດໂຟນເດີດ້ວຍ VS Code
3. ສ້າງໄຟລ໌ຊື່ `index.html`
4. ພິມ `!` ແລ້ວກົດ Enter (VS Code ຈະສ້າງໂຄງຮ່າງໃຫ້ອັດຕະໂນມັດ)
5. ຄລິກຂວາ → Open with Live Server

## ສະໄລ້ 1.7 — ແບບຝຶກຫັດບົດທີ 1
- ຕິດຕັ້ງ VS Code ແລະ Live Server
- ສ້າງໄຟລ໌ `index.html` ແລ້ວຂຽນວ່າ "ສະບາຍດີ ນີ້ແມ່ນເວັບໄຊທຳອິດຂອງຂ້ອຍ"
- ເປີດເບິ່ງໃນ Browser ໃຫ້ໄດ້

---
---

# ບົດທີ 2: HTML ພື້ນຖານ

## ສະໄລ້ 2.1 — HTML ແມ່ນຫຍັງ?
- HTML = **H**yper**T**ext **M**arkup **L**anguage
- ເປັນພາສາສຳລັບ "ວາງໂຄງສ້າງ" ເນື້ອຫາຂອງເວັບ
- ບໍ່ແມ່ນພາສາໂປຣແກຣມ — ແມ່ນພາສາ Markup (ໝາຍເນື້ອຫາ)

## ສະໄລ້ 2.2 — Tag ແມ່ນຫຍັງ?
- HTML ປະກອບດ້ວຍ **Tag** ເປີດ ແລະ ປິດ

```html
<p>ນີ້ແມ່ນຫຍໍ້ໜ້າໜຶ່ງ</p>
```

- `<p>` = tag ເປີດ
- `</p>` = tag ປິດ (ມີ `/`)
- ເນື້ອຫາຢູ່ລະຫວ່າງກາງ

## ສະໄລ້ 2.3 — ໂຄງສ້າງພື້ນຖານຂອງໜ້າ HTML

```html
<!DOCTYPE html>
<html lang="lo">
<head>
    <meta charset="UTF-8">
    <title>ຫົວຂໍ້ເວັບຂອງຂ້ອຍ</title>
</head>
<body>
    <h1>ສະບາຍດີ!</h1>
</body>
</html>
```

- `<head>` = ຂໍ້ມູນຂອງໜ້າເວັບ (ບໍ່ສະແດງໃຫ້ເຫັນ)
- `<body>` = ເນື້ອຫາທີ່ສະແດງໃນ Browser

## ສະໄລ້ 2.4 — ຫົວຂໍ້ (Headings)

```html
<h1>ຫົວຂໍ້ໃຫຍ່ສຸດ</h1>
<h2>ຫົວຂໍ້ຮອງ</h2>
<h3>ຫົວຂໍ້ຍ່ອຍ</h3>
<h6>ຫົວຂໍ້ນ້ອຍສຸດ</h6>
```

- ມີ h1 ຮອດ h6
- 1 ໜ້າຄວນມີ `<h1>` ດຽວເທົ່ານັ້ນ

## ສະໄລ້ 2.5 — ຫຍໍ້ໜ້າ ແລະ ການຕັດແຖວ

```html
<p>ນີ້ແມ່ນຫຍໍ້ໜ້າທຳອິດ</p>
<p>ນີ້ແມ່ນຫຍໍ້ໜ້າທີສອງ</p>
<br>  <!-- ຕັດແຖວ -->
<hr>  <!-- ເສັ້ນຂີດແບ່ງ -->
```

## ສະໄລ້ 2.6 — ຕົວໜາ, ຕົວອຽງ

```html
<strong>ຕົວໜາ (ສຳຄັນ)</strong>
<em>ຕົວອຽງ (ເນັ້ນ)</em>
```

## ສະໄລ້ 2.7 — ລາຍການ (List)

```html
<!-- ລາຍການແບບມີໝາຍເລກ -->
<ol>
    <li>ຕື່ນນອນ</li>
    <li>ແປງແຂ້ວ</li>
    <li>ກິນເຂົ້າເຊົ້າ</li>
</ol>

<!-- ລາຍການແບບຈຸດ -->
<ul>
    <li>ໝາກກ້ຽງ</li>
    <li>ໝາກມ່ວງ</li>
    <li>ໝາກຫຸ່ງ</li>
</ul>
```

## ສະໄລ້ 2.8 — Comment (ໝາຍເຫດໃນໂຄດ)

```html
<!-- ນີ້ແມ່ນ comment — Browser ຈະບໍ່ສະແດງ -->
```

- ໃຊ້ຂຽນອະທິບາຍໂຄດ ຫຼື ປິດໂຄດຊົ່ວຄາວ

## ສະໄລ້ 2.9 — ແບບຝຶກຫັດບົດທີ 2
ສ້າງໜ້າ "ແນະນຳຕົວເອງ" ປະກອບດ້ວຍ:
- `<h1>` ຊື່ຂອງຕົນເອງ
- `<p>` ແນະນຳຕົວເອງ 2–3 ປະໂຫຍກ
- `<ul>` ລາຍການສິ່ງທີ່ມັກ 3 ຢ່າງ
- `<ol>` ຕາຕະລາງກິດຈະວັດປະຈຳວັນ

---
---

# ບົດທີ 3: HTML ຕໍ່ — ຮູບພາບ, ລິ້ງ, ຕາຕະລາງ, ຟອມ

## ສະໄລ້ 3.1 — Attribute ແມ່ນຫຍັງ?
- ຂໍ້ມູນເພີ່ມເຕີມທີ່ໃສ່ໃນ tag ເປີດ

```html
<tag attribute="ຄ່າ">ເນື້ອຫາ</tag>
```

## ສະໄລ້ 3.2 — ລິ້ງ (Link)

```html
<a href="https://google.com">ໄປຫາ Google</a>

<!-- ເປີດໃນແທັບໃໝ່ -->
<a href="https://google.com" target="_blank">ເປີດແທັບໃໝ່</a>

<!-- ລິ້ງໄປໜ້າອື່ນໃນເວັບຕົນເອງ -->
<a href="about.html">ກ່ຽວກັບເຮົາ</a>
```

## ສະໄລ້ 3.3 — ຮູບພາບ

```html
<img src="photo.jpg" alt="ຮູບຂອງຂ້ອຍ" width="300">
```

- `src` = ທີ່ຢູ່ຂອງຮູບ
- `alt` = ຄຳອະທິບາຍຮູບ (ສະແດງເມື່ອຮູບບໍ່ຂຶ້ນ)
- `<img>` ບໍ່ມີ tag ປິດ

## ສະໄລ້ 3.4 — ຕາຕະລາງ (Table)

```html
<table border="1">
    <tr>
        <th>ຊື່</th>
        <th>ອາຍຸ</th>
    </tr>
    <tr>
        <td>ສົມພອນ</td>
        <td>25</td>
    </tr>
</table>
```

- `<tr>` = ແຖວ, `<th>` = ຫົວຕາຕະລາງ, `<td>` = ຊ່ອງຂໍ້ມູນ

## ສະໄລ້ 3.5 — ຟອມ (Form) ພາກ 1

```html
<form>
    <label>ຊື່:</label>
    <input type="text" placeholder="ພິມຊື່ຂອງທ່ານ">

    <label>ລະຫັດຜ່ານ:</label>
    <input type="password">

    <button type="submit">ສົ່ງຂໍ້ມູນ</button>
</form>
```

## ສະໄລ້ 3.6 — ຟອມ ພາກ 2: input ຊະນິດຕ່າງໆ

```html
<input type="text">      <!-- ຂໍ້ຄວາມ -->
<input type="password">  <!-- ລະຫັດຜ່ານ -->
<input type="email">     <!-- ອີເມວ -->
<input type="number">    <!-- ຕົວເລກ -->
<input type="date">      <!-- ວັນທີ -->
<input type="checkbox">  <!-- ໝາຍຕິກ -->
<input type="radio">     <!-- ເລືອກອັນດຽວ -->
<textarea></textarea>    <!-- ຂໍ້ຄວາມຍາວ -->
```

## ສະໄລ້ 3.7 — div ແລະ span

```html
<div>ກ່ອງໃຫຍ່ — ໃຊ້ຈັດກຸ່ມເນື້ອຫາ (ຂຶ້ນແຖວໃໝ່)</div>
<span>ກ່ອງນ້ອຍ — ໃຊ້ໃນແຖວດຽວກັນ</span>
```

- `div` ແລະ `span` ຈະສຳຄັນຫຼາຍເມື່ອຮຽນ CSS

## ສະໄລ້ 3.8 — Semantic HTML (HTML ທີ່ມີຄວາມໝາຍ)

```html
<header>ສ່ວນຫົວເວັບ</header>
<nav>ເມນູນຳທາງ</nav>
<main>ເນື້ອຫາຫຼັກ</main>
<footer>ສ່ວນທ້າຍເວັບ</footer>
```

## ສະໄລ້ 3.9 — ແບບຝຶກຫັດບົດທີ 3
ສ້າງໜ້າ "ໂປຣຟາຍສ່ວນຕົວ" ປະກອບດ້ວຍ:
- ຮູບພາບຂອງຕົນເອງ (ຫຼືຮູບໃດກໍໄດ້)
- ລິ້ງໄປຫາ Facebook ຫຼືເວັບທີ່ມັກ
- ຕາຕະລາງຕາຕະລາງຮຽນ/ວຽກ 1 ອາທິດ
- ຟອມຕິດຕໍ່ (ຊື່, ອີເມວ, ຂໍ້ຄວາມ, ປຸ່ມສົ່ງ)

---
---

# ບົດທີ 4: CSS ພື້ນຖານ

## ສະໄລ້ 4.1 — CSS ແມ່ນຫຍັງ?
- CSS = **C**ascading **S**tyle **S**heets
- ໃຊ້ຕົກແຕ່ງ HTML ໃຫ້ສວຍງາມ: ສີ, ຂະໜາດ, ຕຳແໜ່ງ
- HTML ຄືໂຄງເຮືອນ → CSS ຄືສີທາ ແລະ ການຕົກແຕ່ງ

## ສະໄລ້ 4.2 — ຮູບແບບການຂຽນ CSS

```css
selector {
    property: value;
}
```

ຕົວຢ່າງ:

```css
h1 {
    color: red;
    font-size: 40px;
}
```

- ອ່ານວ່າ: "ໃຫ້ h1 ທຸກຕົວ ມີສີແດງ ຂະໜາດ 40px"

## ສະໄລ້ 4.3 — 3 ວິທີໃສ່ CSS

```html
<!-- 1. Inline (ໃສ່ໃນ tag ໂດຍກົງ) — ບໍ່ແນະນຳ -->
<p style="color: red;">ຂໍ້ຄວາມສີແດງ</p>

<!-- 2. Internal (ໃສ່ໃນ <head>) -->
<style>
    p { color: red; }
</style>

<!-- 3. External (ໄຟລ໌ແຍກ) — ແນະນຳ! -->
<link rel="stylesheet" href="style.css">
```

## ສະໄລ້ 4.4 — Selector ພື້ນຖານ

```css
/* ເລືອກຕາມຊື່ tag */
p { color: blue; }

/* ເລືອກຕາມ class (ໃຊ້ຊ້ຳໄດ້ຫຼາຍບ່ອນ) */
.highlight { background-color: yellow; }

/* ເລືອກຕາມ id (ໃຊ້ໄດ້ບ່ອນດຽວ) */
#header { font-size: 30px; }
```

```html
<p class="highlight">ພື້ນຫຼັງເຫຼືອງ</p>
<h1 id="header">ຫົວຂໍ້ໃຫຍ່</h1>
```

## ສະໄລ້ 4.5 — ສີ (Color)

```css
p {
    color: red;                  /* ຊື່ສີ */
    color: #ff0000;              /* ລະຫັດ Hex */
    color: rgb(255, 0, 0);       /* RGB */
    background-color: #f0f0f0;   /* ສີພື້ນຫຼັງ */
}
```

- ເຄື່ອງມືເລືອກສີ: ຄົ້ນຫາ "color picker" ໃນ Google

## ສະໄລ້ 4.6 — ຕົວອັກສອນ (Font)

```css
p {
    font-size: 18px;            /* ຂະໜາດ */
    font-weight: bold;          /* ຄວາມໜາ */
    font-family: 'Noto Sans Lao', sans-serif;  /* ຮູບແບບຕົວອັກສອນ */
    text-align: center;         /* ຈັດກາງ */
    line-height: 1.6;           /* ໄລຍະຫ່າງລະຫວ່າງແຖວ */
}
```

- ຕົວອັກສອນລາວແນະນຳ: **Noto Sans Lao** (Google Fonts)

## ສະໄລ້ 4.7 — ໃຊ້ Google Fonts (ຕົວອັກສອນລາວ)

```html
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao&display=swap" rel="stylesheet">
```

```css
body {
    font-family: 'Noto Sans Lao', sans-serif;
}
```

## ສະໄລ້ 4.8 — ແບບຝຶກຫັດບົດທີ 4
ເອົາໜ້າ "ໂປຣຟາຍສ່ວນຕົວ" ຈາກບົດ 3 ມາຕົກແຕ່ງ:
- ສ້າງໄຟລ໌ `style.css` ແລ້ວເຊື່ອມກັບ HTML
- ປ່ຽນສີພື້ນຫຼັງຂອງໜ້າເວັບ
- ປ່ຽນສີ ແລະ ຂະໜາດຫົວຂໍ້
- ໃຊ້ font Noto Sans Lao
- ຈັດຂໍ້ຄວາມໃຫ້ຢູ່ກາງ

---
---

# ບົດທີ 5: CSS Box Model

## ສະໄລ້ 5.1 — ທຸກຢ່າງແມ່ນກ່ອງ!
- ທຸກ element ໃນ HTML ແມ່ນກ່ອງສີ່ຫຼ່ຽມ
- ກ່ອງແຕ່ລະອັນມີ 4 ຊັ້ນ:

```
┌─────────── margin ───────────┐
│  ┌──────── border ────────┐  │
│  │  ┌───── padding ─────┐ │  │
│  │  │     content       │ │  │
│  │  └───────────────────┘ │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

## ສະໄລ້ 5.2 — Content, Padding, Border, Margin
- **Content** = ເນື້ອຫາ (ຂໍ້ຄວາມ, ຮູບ)
- **Padding** = ໄລຍະຫ່າງ ດ້ານໃນ (ລະຫວ່າງເນື້ອຫາກັບຂອບ)
- **Border** = ເສັ້ນຂອບ
- **Margin** = ໄລຍະຫ່າງ ດ້ານນອກ (ຫ່າງຈາກກ່ອງອື່ນ)

## ສະໄລ້ 5.3 — ຕົວຢ່າງ Box Model

```css
.card {
    width: 300px;
    padding: 20px;
    border: 2px solid black;
    margin: 10px;
}
```

## ສະໄລ້ 5.4 — ຂຽນແບບຫຍໍ້ (Shorthand)

```css
/* ທຸກດ້ານເທົ່າກັນ */
padding: 20px;

/* ເທິງ-ລຸ່ມ 10px, ຊ້າຍ-ຂວາ 20px */
padding: 10px 20px;

/* ເທິງ ຂວາ ລຸ່ມ ຊ້າຍ (ຕາມເຂັມໂມງ) */
padding: 10px 20px 30px 40px;
```

## ສະໄລ້ 5.5 — Border ແລະ ມູມມົນ

```css
.box {
    border: 1px solid #ccc;     /* ໜາ ຮູບແບບ ສີ */
    border-radius: 10px;        /* ມູມມົນ */
    border-radius: 50%;         /* ວົງມົນ (ຖ້າ width=height) */
}
```

## ສະໄລ້ 5.6 — ເງົາ (Shadow)

```css
.card {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    /*          x  y  ຄວາມມົວ  ສີ */
}
```

## ສະໄລ້ 5.7 — ເຄື່ອງມືສຳຄັນ: DevTools
- ກົດ **F12** ຫຼື ຄລິກຂວາ → Inspect ໃນ Chrome
- ເບິ່ງ Box Model ຂອງແຕ່ລະ element ໄດ້ແບບສົດໆ
- ທົດລອງແກ້ CSS ໃນ Browser ໄດ້ເລີຍ (ບໍ່ບັນທຶກ)

## ສະໄລ້ 5.8 — ແບບຝຶກຫັດບົດທີ 5
ສ້າງ "ນາມບັດ" (Card) ດ້ວຍ HTML + CSS:
- ກ່ອງຂະໜາດ 300px ມີຮູບ, ຊື່, ອາຊີບ
- ມີ padding, ມູມມົນ, ເງົາ
- ຈັດໃຫ້ຢູ່ກາງໜ້າຈໍ (ໃບ້: `margin: 0 auto;`)

---
---

# ບົດທີ 6: CSS Layout — Flexbox

## ສະໄລ້ 6.1 — ບັນຫາ: ຈັດວາງຂ້າງກັນແນວໃດ?
- ປົກກະຕິ `div` ຈະຊ້ອນກັນລົງລຸ່ມ
- ຢາກໃຫ້ຢູ່ຂ້າງກັນ? ຢາກຈັດກາງ? → ໃຊ້ **Flexbox**

## ສະໄລ້ 6.2 — ເລີ່ມໃຊ້ Flexbox

```css
.container {
    display: flex;
}
```

- ໃສ່ທີ່ **ກ່ອງແມ່** (parent) → ລູກທຸກອັນຈະຮຽງເປັນແຖວ

```html
<div class="container">
    <div>ກ່ອງ 1</div>
    <div>ກ່ອງ 2</div>
    <div>ກ່ອງ 3</div>
</div>
```

## ສະໄລ້ 6.3 — ຈັດວາງແນວນອນ: justify-content

```css
.container {
    display: flex;
    justify-content: flex-start;    /* ຊິດຊ້າຍ (ຄ່າເດີມ) */
    justify-content: center;        /* ຢູ່ກາງ */
    justify-content: flex-end;      /* ຊິດຂວາ */
    justify-content: space-between; /* ກະຈາຍ ຫ່າງເທົ່າກັນ */
}
```

## ສະໄລ້ 6.4 — ຈັດວາງແນວຕັ້ງ: align-items

```css
.container {
    display: flex;
    align-items: center;    /* ຈັດກາງແນວຕັ້ງ */
}
```

## ສະໄລ້ 6.5 — ສູດຈັດກາງທີ່ໃຊ້ເລື້ອຍທີ່ສຸດ

```css
.container {
    display: flex;
    justify-content: center;  /* ກາງແນວນອນ */
    align-items: center;      /* ກາງແນວຕັ້ງ */
    height: 100vh;            /* ສູງເຕັມຈໍ */
}
```

## ສະໄລ້ 6.6 — ທິດທາງ ແລະ ໄລຍະຫ່າງ

```css
.container {
    display: flex;
    flex-direction: row;     /* ຮຽງແນວນອນ (ຄ່າເດີມ) */
    flex-direction: column;  /* ຮຽງແນວຕັ້ງ */
    gap: 20px;               /* ໄລຍະຫ່າງລະຫວ່າງລູກ */
    flex-wrap: wrap;         /* ຕັດລົງແຖວໃໝ່ເມື່ອບໍ່ພໍ */
}
```

## ສະໄລ້ 6.7 — ຕົວຢ່າງ: ສ້າງ Navbar

```html
<nav class="navbar">
    <div class="logo">ໂລໂກ້</div>
    <ul class="menu">
        <li><a href="#">ໜ້າຫຼັກ</a></li>
        <li><a href="#">ກ່ຽວກັບ</a></li>
        <li><a href="#">ຕິດຕໍ່</a></li>
    </ul>
</nav>
```

```css
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 30px;
    background-color: #333;
    color: white;
}
.menu {
    display: flex;
    gap: 20px;
    list-style: none;
}
```

## ສະໄລ້ 6.8 — ເກມຝຶກ Flexbox
- **Flexbox Froggy** — flexboxfroggy.com (ມີໃຫ້ຫຼິ້ນຟຣີ)
- ຝຶກ Flexbox ຜ່ານການຫຼິ້ນເກມຍ້າຍກົບ

## ສະໄລ້ 6.9 — ແບບຝຶກຫັດບົດທີ 6
- ສ້າງ Navbar ຄືຕົວຢ່າງ
- ສ້າງແຖວນາມບັດ (Card) 3 ອັນຢູ່ຂ້າງກັນ ຫ່າງເທົ່າກັນ
- ຫຼິ້ນ Flexbox Froggy ຢ່າງໜ້ອຍ 10 ດ່ານ

---
---

# ບົດທີ 7: Responsive Design

## ສະໄລ້ 7.1 — Responsive ແມ່ນຫຍັງ?
- ເວັບທີ່ສະແດງຜົນດີ ທັງໃນຄອມ, ແທັບເລັດ, ມືຖື
- ຄົນສ່ວນໃຫຍ່ເຂົ້າເວັບຈາກ **ມືຖື** → ສຳຄັນຫຼາຍ!

## ສະໄລ້ 7.2 — Viewport Meta Tag (ຫ້າມລືມ!)

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

- ໃສ່ໃນ `<head>` ສະເໝີ — ບອກມືຖືວ່າຢ່າຫຍໍ້ໜ້າເວັບ

## ສະໄລ້ 7.3 — Media Query

```css
/* ຄອມ: ພື້ນຫຼັງຟ້າ */
body {
    background-color: lightblue;
}

/* ຈໍນ້ອຍກວ່າ 768px (ມືຖື): ພື້ນຫຼັງເຫຼືອງ */
@media (max-width: 768px) {
    body {
        background-color: lightyellow;
    }
}
```

## ສະໄລ້ 7.4 — ຂະໜາດຈໍທີ່ໃຊ້ເລື້ອຍ
- ມືຖື: ນ້ອຍກວ່າ 768px
- ແທັບເລັດ: 768px – 1024px
- ຄອມ: ໃຫຍ່ກວ່າ 1024px

## ສະໄລ້ 7.5 — ໜ່ວຍວັດແທກແບບຢືດຢຸ່ນ

```css
.box {
    width: 300px;    /* ຄົງທີ່ — ບໍ່ຢືດ */
    width: 50%;      /* ເຄິ່ງໜຶ່ງຂອງກ່ອງແມ່ */
    width: 100vw;    /* ເຕັມຄວາມກວ້າງຈໍ */
    height: 100vh;   /* ເຕັມຄວາມສູງຈໍ */
    max-width: 800px; /* ກວ້າງສຸດບໍ່ເກີນ 800px */
}
```

## ສະໄລ້ 7.6 — ຕົວຢ່າງ: Card ຮຽງແຖວ → ຊ້ອນກັນໃນມືຖື

```css
.cards {
    display: flex;
    gap: 20px;
}

@media (max-width: 768px) {
    .cards {
        flex-direction: column;  /* ມືຖື: ຊ້ອນລົງລຸ່ມ */
    }
}
```

## ສະໄລ້ 7.7 — ທົດສອບໃນ Chrome
- ກົດ F12 → ກົດໄອຄອນຮູບມືຖື (Toggle Device Toolbar)
- ເລືອກຂະໜາດຈໍ iPhone, iPad ໄດ້ເລີຍ

## ສະໄລ້ 7.8 — ແບບຝຶກຫັດບົດທີ 7
- ເອົາໜ້ານາມບັດ 3 ອັນຈາກບົດ 6 ມາເຮັດ Responsive:
  - ຄອມ: 3 ອັນຂ້າງກັນ
  - ມືຖື: ຊ້ອນກັນລົງລຸ່ມ
- ທົດສອບດ້ວຍ Device Toolbar ໃນ Chrome

---
---

# ບົດທີ 8: JavaScript ພື້ນຖານ — ຕົວແປ ແລະ ຊະນິດຂໍ້ມູນ

## ສະໄລ້ 8.1 — JavaScript ແມ່ນຫຍັງ?
- ພາສາໂປຣແກຣມ ທີ່ເຮັດໃຫ້ເວັບ "ໂຕ້ຕອບໄດ້"
- ຕົວຢ່າງ: ກົດປຸ່ມແລ້ວມີຫຍັງເກີດຂຶ້ນ, ຟອມແຈ້ງເຕືອນ, ເກມ
- HTML = ໂຄງສ້າງ, CSS = ຄວາມງາມ, **JS = ສະໝອງ**

## ສະໄລ້ 8.2 — ໃສ່ JavaScript ໃນເວັບແນວໃດ?

```html
<body>
    <h1>ສະບາຍດີ</h1>

    <!-- ໃສ່ກ່ອນປິດ body -->
    <script src="script.js"></script>
</body>
```

## ສະໄລ້ 8.3 — ຄຳສັ່ງທຳອິດ: console.log

```javascript
console.log("ສະບາຍດີ ໂລກ!");
```

- ເບິ່ງຜົນທີ່: F12 → ແທັບ **Console**
- `console.log` = ເຄື່ອງມືເບິ່ງຄ່າ / ຫາຂໍ້ຜິດພາດ

## ສະໄລ້ 8.4 — ຕົວແປ (Variable)

```javascript
let name = "ສົມພອນ";     // ປ່ຽນຄ່າໄດ້
const age = 25;           // ປ່ຽນຄ່າບໍ່ໄດ້ (ຄົງທີ່)

name = "ບຸນມີ";           // ໄດ້
age = 30;                 // ຜິດ! Error
```

- ແນະນຳ: ໃຊ້ `const` ເປັນຫຼັກ, ໃຊ້ `let` ເມື່ອຕ້ອງປ່ຽນຄ່າ
- `var` ແມ່ນແບບເກົ່າ — ບໍ່ຕ້ອງໃຊ້

## ສະໄລ້ 8.5 — ຊະນິດຂໍ້ມູນ (Data Types)

```javascript
const name = "ສົມພອນ";        // String (ຂໍ້ຄວາມ)
const age = 25;               // Number (ຕົວເລກ)
const isStudent = true;       // Boolean (ຈິງ/ບໍ່ຈິງ)
const fruits = ["ໝາກກ້ຽງ", "ໝາກມ່ວງ"];  // Array (ລາຍການ)
const person = {              // Object (ວັດຖຸ)
    name: "ສົມພອນ",
    age: 25
};
```

## ສະໄລ້ 8.6 — ການຄຳນວນ

```javascript
const a = 10;
const b = 3;

console.log(a + b);   // 13
console.log(a - b);   // 7
console.log(a * b);   // 30
console.log(a / b);   // 3.333...
console.log(a % b);   // 1 (ເສດຫານ)
```

## ສະໄລ້ 8.7 — ຕໍ່ຂໍ້ຄວາມ (Template String)

```javascript
const name = "ສົມພອນ";
const age = 25;

// ແບບເກົ່າ
console.log("ຊື່ " + name + " ອາຍຸ " + age + " ປີ");

// ແບບໃໝ່ (ແນະນຳ) — ໃຊ້ backtick ` `
console.log(`ຊື່ ${name} ອາຍຸ ${age} ປີ`);
```

## ສະໄລ້ 8.8 — ຮັບຄ່າຈາກຜູ້ໃຊ້ (ງ່າຍສຸດ)

```javascript
const name = prompt("ເຈົ້າຊື່ຫຍັງ?");
alert(`ສະບາຍດີ ${name}!`);
```

## ສະໄລ້ 8.9 — ແບບຝຶກຫັດບົດທີ 8
1. ສ້າງຕົວແປເກັບ ຊື່, ອາຍຸ, ບ້ານເກີດ ຂອງຕົນເອງ ແລ້ວ log ອອກມາເປັນປະໂຫຍກດຽວ
2. ຄຳນວນອາຍຸເປັນ ວັນ (ອາຍຸ × 365) ແລ້ວ log ອອກມາ
3. ໃຊ້ prompt ຖາມຊື່ຜູ້ໃຊ້ ແລ້ວ alert ທັກທາຍ

---
---

# ບົດທີ 9: JavaScript — ເງື່ອນໄຂ, ວົງວຽນ, ຟັງຊັນ

## ສະໄລ້ 9.1 — ເງື່ອນໄຂ: if / else

```javascript
const age = 18;

if (age >= 18) {
    console.log("ເປັນຜູ້ໃຫຍ່ແລ້ວ");
} else {
    console.log("ຍັງບໍ່ທັນເປັນຜູ້ໃຫຍ່");
}
```

## ສະໄລ້ 9.2 — ຕົວປຽບທຽບ

```javascript
a === b   // ເທົ່າກັນ (ໃຊ້ 3 ຕົວສະເໝີ!)
a !== b   // ບໍ່ເທົ່າກັນ
a > b     // ໃຫຍ່ກວ່າ
a >= b    // ໃຫຍ່ກວ່າ ຫຼື ເທົ່າກັບ
a < b     // ນ້ອຍກວ່າ

// ລວມເງື່ອນໄຂ
a > 5 && b < 10   // ແລະ (ທັງສອງຕ້ອງຈິງ)
a > 5 || b < 10   // ຫຼື (ອັນໃດອັນໜຶ່ງຈິງ)
```

## ສະໄລ້ 9.3 — else if

```javascript
const score = 75;

if (score >= 80) {
    console.log("ເກຣດ A");
} else if (score >= 70) {
    console.log("ເກຣດ B");
} else if (score >= 60) {
    console.log("ເກຣດ C");
} else {
    console.log("ຕ້ອງພະຍາຍາມອີກ");
}
```

## ສະໄລ້ 9.4 — ວົງວຽນ: for loop

```javascript
// ນັບ 1 ຮອດ 5
for (let i = 1; i <= 5; i++) {
    console.log(`ຮອບທີ ${i}`);
}
```

- `let i = 1` → ເລີ່ມທີ່ 1
- `i <= 5` → ວົນຈົນກວ່າເງື່ອນໄຂບໍ່ຈິງ
- `i++` → ເພີ່ມທີລະ 1

## ສະໄລ້ 9.5 — ວົນອ່ານ Array

```javascript
const fruits = ["ໝາກກ້ຽງ", "ໝາກມ່ວງ", "ໝາກຫຸ່ງ"];

for (const fruit of fruits) {
    console.log(fruit);
}
```

## ສະໄລ້ 9.6 — ຟັງຊັນ (Function)
- ຟັງຊັນ = ຊຸດຄຳສັ່ງທີ່ຕັ້ງຊື່ໄວ້ ເອີ້ນໃຊ້ຊ້ຳໄດ້

```javascript
function greet(name) {
    console.log(`ສະບາຍດີ ${name}!`);
}

greet("ສົມພອນ");   // ສະບາຍດີ ສົມພອນ!
greet("ບຸນມີ");    // ສະບາຍດີ ບຸນມີ!
```

## ສະໄລ້ 9.7 — ຟັງຊັນທີ່ສົ່ງຄ່າກັບ (return)

```javascript
function add(a, b) {
    return a + b;
}

const result = add(5, 3);
console.log(result);   // 8
```

## ສະໄລ້ 9.8 — Arrow Function (ແບບຫຍໍ້)

```javascript
const add = (a, b) => {
    return a + b;
};

// ຫຍໍ້ອີກ (ແຖວດຽວ)
const add2 = (a, b) => a + b;
```

## ສະໄລ້ 9.9 — ແບບຝຶກຫັດບົດທີ 9
1. ຂຽນໂປຣແກຣມຕັດເກຣດ: ຮັບຄະແນນຈາກ prompt ແລ້ວບອກເກຣດ
2. ໃຊ້ for loop ພິມສູດຄູນແມ່ 2 (2×1 ຮອດ 2×12)
3. ຂຽນຟັງຊັນ `calculateArea(width, height)` ຄຳນວນເນື້ອທີ່ສີ່ຫຼ່ຽມ

---
---

# ບົດທີ 10: JavaScript + DOM — ເຮັດໃຫ້ເວັບໂຕ້ຕອບໄດ້

## ສະໄລ້ 10.1 — DOM ແມ່ນຫຍັງ?
- DOM = Document Object Model
- ຄື "ແຜນທີ່" ຂອງ HTML ທີ່ JavaScript ເຂົ້າໄປແກ້ໄຂໄດ້
- JS ສາມາດ: ປ່ຽນຂໍ້ຄວາມ, ປ່ຽນສີ, ເຊື່ອງ/ສະແດງ, ເພີ່ມ/ລຶບ element

## ສະໄລ້ 10.2 — ເລືອກ Element

```html
<h1 id="title">ສະບາຍດີ</h1>
<p class="text">ຂໍ້ຄວາມ</p>
```

```javascript
const title = document.getElementById("title");
const text = document.querySelector(".text");
```

- `querySelector` ໃຊ້ໄດ້ກັບທຸກ selector ຄື CSS

## ສະໄລ້ 10.3 — ປ່ຽນເນື້ອຫາ

```javascript
title.textContent = "ຂໍ້ຄວາມໃໝ່!";
```

## ສະໄລ້ 10.4 — ປ່ຽນ Style

```javascript
title.style.color = "red";
title.style.fontSize = "50px";
```

- ສັງເກດ: `font-size` ໃນ CSS → `fontSize` ໃນ JS

## ສະໄລ້ 10.5 — Event: ຟັງການກົດປຸ່ມ

```html
<button id="myBtn">ກົດຂ້ອຍ!</button>
```

```javascript
const btn = document.getElementById("myBtn");

btn.addEventListener("click", () => {
    alert("ເຈົ້າກົດປຸ່ມແລ້ວ!");
});
```

## ສະໄລ້ 10.6 — ຕົວຢ່າງເຕັມ: ປຸ່ມປ່ຽນສີພື້ນຫຼັງ

```html
<button id="colorBtn">ປ່ຽນສີ</button>
```

```javascript
const colorBtn = document.getElementById("colorBtn");
const colors = ["lightblue", "lightgreen", "lightpink", "lightyellow"];
let index = 0;

colorBtn.addEventListener("click", () => {
    document.body.style.backgroundColor = colors[index];
    index = (index + 1) % colors.length;
});
```

## ສະໄລ້ 10.7 — ຮັບຄ່າຈາກ input

```html
<input type="text" id="nameInput" placeholder="ພິມຊື່">
<button id="greetBtn">ທັກທາຍ</button>
<p id="result"></p>
```

```javascript
const greetBtn = document.getElementById("greetBtn");

greetBtn.addEventListener("click", () => {
    const name = document.getElementById("nameInput").value;
    document.getElementById("result").textContent = `ສະບາຍດີ ${name}!`;
});
```

## ສະໄລ້ 10.8 — ຕົວຢ່າງ: ເຄື່ອງນັບເລກ (Counter)

```html
<h1 id="count">0</h1>
<button id="plus">+</button>
<button id="minus">−</button>
```

```javascript
let count = 0;
const display = document.getElementById("count");

document.getElementById("plus").addEventListener("click", () => {
    count++;
    display.textContent = count;
});

document.getElementById("minus").addEventListener("click", () => {
    count--;
    display.textContent = count;
});
```

## ສະໄລ້ 10.9 — ແບບຝຶກຫັດບົດທີ 10
1. ສ້າງເຄື່ອງນັບເລກ ຄືຕົວຢ່າງ ແລ້ວເພີ່ມປຸ່ມ Reset
2. ສ້າງຟອມທັກທາຍ: ພິມຊື່ → ກົດປຸ່ມ → ສະແດງ "ສະບາຍດີ [ຊື່]"
3. ໂຈດເສີມ: ເຄື່ອງຄິດໄລ່ງ່າຍໆ (ບວກເລກ 2 ຕົວ)

---
---

# ບົດທີ 11: ໂປຣເຈັກທ້າຍຫຼັກສູດ

## ສະໄລ້ 11.1 — ໂຈດ: ເວັບໄຊໂປຣຟາຍສ່ວນຕົວ (Portfolio)
ນຳທຸກຢ່າງທີ່ຮຽນມາລວມກັນ ສ້າງເວັບ 1 ໜ້າ ປະກອບດ້ວຍ:

1. **Navbar** — ໂລໂກ້ + ເມນູ (Flexbox)
2. **ສ່ວນແນະນຳຕົວ** — ຮູບ + ຊື່ + ຄຳອະທິບາຍ
3. **ທັກສະ** — ນາມບັດ (Card) 3 ອັນ
4. **ຟອມຕິດຕໍ່** — ຊື່, ອີເມວ, ຂໍ້ຄວາມ
5. **Footer**

## ສະໄລ້ 11.2 — ເງື່ອນໄຂ
- ຕ້ອງ Responsive (ເບິ່ງໃນມືຖືໄດ້)
- ໃຊ້ Google Fonts (Noto Sans Lao)
- ມີ JavaScript ຢ່າງໜ້ອຍ 1 ຢ່າງ ເຊັ່ນ:
  - ປຸ່ມປ່ຽນໂໝດມືດ/ແຈ້ງ (Dark mode)
  - ກົດສົ່ງຟອມແລ້ວສະແດງຂໍ້ຄວາມຂອບໃຈ

## ສະໄລ້ 11.3 — ໂຄງສ້າງໄຟລ໌

```
portfolio/
├── index.html
├── style.css
├── script.js
└── images/
    └── profile.jpg
```

## ສະໄລ້ 11.4 — ຂັ້ນຕອນແນະນຳ
1. ຂຽນ HTML ໃຫ້ຄົບກ່ອນ (ຍັງບໍ່ຕ້ອງງາມ)
2. ຕົກແຕ່ງດ້ວຍ CSS ທີລະສ່ວນ (ເທິງລົງລຸ່ມ)
3. ເຮັດ Responsive
4. ເພີ່ມ JavaScript ສຸດທ້າຍ

## ສະໄລ້ 11.5 — ນຳສະເໜີຜົນງານ
- ນັກຮຽນແຕ່ລະຄົນນຳສະເໜີເວັບຂອງຕົນເອງ 5 ນາທີ
- ບອກວ່າ: ພູມໃຈຫຍັງທີ່ສຸດ? ຕິດຂັດຫຍັງ? ແກ້ແນວໃດ?

## ສະໄລ້ 11.6 — ຮຽນຕໍ່ຫຍັງດີ?
- **Git & GitHub** — ເກັບໂຄດ ແລະ ເອົາเວັບຂຶ້ນອອນລາຍຟຣີ (GitHub Pages)
- **CSS Grid** — Layout ຂັ້ນສູງ
- **JavaScript ຂັ້ນສູງ** — API, fetch, async
- **Framework** — React, Vue (ເມື່ອ JS ແໜ້ນແລ້ວ)

---
---

# ພາກຜະໜວກ: ຄຳແນະນຳສຳລັບຜູ້ສອນ

## ຫຼັກການສອນ
1. **ສອນໜ້ອຍ ຝຶກຫຼາຍ** — ອະທິບາຍ 30% ລົງມື 70%
2. **Live Coding** — ພິມໂຄດໃຫ້ເບິ່ງສົດໆ ຢ່າໃຊ້ແຕ່ສະໄລ້
3. **ໃຫ້ຜິດພາດ** — ຂໍ້ຜິດພາດ (Error) ແມ່ນຄູທີ່ດີທີ່ສຸດ ສອນວິທີອ່ານ Error
4. **ທວນຄືນທຸກຄັ້ງ** — ເລີ່ມຄາບຮຽນດ້ວຍການທວນ 10 ນາທີ
5. **ໂຈດໃກ້ຕົວ** — ໃຊ້ຕົວຢ່າງທີ່ນັກຮຽນຮູ້ຈັກ (ຊື່ລາວ, ອາຫານລາວ, ສະຖານທີ່ໃນລາວ)

## ໂຄງສ້າງຄາບຮຽນແນະນຳ (2 ຊົ່ວໂມງ)
| ເວລາ | ກິດຈະກຳ |
|-------|----------|
| 10 ນາທີ | ທວນບົດຮຽນເກົ່າ |
| 40 ນາທີ | ສອນເນື້ອຫາໃໝ່ + Live Coding |
| 10 ນາທີ | ພັກ |
| 50 ນາທີ | ນັກຮຽນລົງມືເຮັດແບບຝຶກຫັດ |
| 10 ນາທີ | ສະຫຼຸບ + ຕອບຄຳຖາມ |

## ແຫຼ່ງຮຽນຮູ້ເພີ່ມເຕີມ
- MDN Web Docs — developer.mozilla.org (ເອກະສານມາດຕະຖານ)
- W3Schools — w3schools.com (ຕົວຢ່າງງ່າຍໆ)
- freeCodeCamp — freecodecamp.org (ຝຶກຟຣີ)
- Flexbox Froggy — flexboxfroggy.com (ເກມຝຶກ Flexbox)
- CSS Diner — flukeout.github.io (ເກມຝຶກ CSS Selector)
