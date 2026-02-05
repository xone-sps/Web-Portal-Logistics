# SEO Quick Reference Card

## 🚀 Adding SEO to a New Page

### Step 1: Import the composable
```vue
<script setup lang="ts">
import { useSeo } from '@/composables/useSeo';
</script>
```

### Step 2: Call useSeo with your config
```vue
useSeo({
  title: 'Your Page Title - HAL Express',
  description: 'Brief description of this page',
  keywords: 'keyword1, keyword2, keyword3',
  ogImage: '/icons/logo.png'
});
```

---

## 📋 Predefined Page Configs

Use these for common pages:

```vue
import { useSeo, pageSeoConfig } from '@/composables/useSeo';

// Dashboard
useSeo(pageSeoConfig.dashboard);

// Tracking
useSeo(pageSeoConfig.tracking);

// COD Service
useSeo(pageSeoConfig.cod);

// Contact
useSeo(pageSeoConfig.contact);
```

---

## 🎯 Target Keywords (Use These!)

**Lao Keywords:**
- ຂົນສົ່ງດ່ວນລາວ
- ສົ່ງພັດສະດຸ
- ຕິດຕາມພັດສະດຸ
- COD ລາວ
- ຂົນສົ່ງຊາຍແດນ

**English Keywords:**
- logistics Laos
- express delivery Laos
- parcel service Laos
- track parcel Laos
- COD service Laos

---

## ✍️ Writing Good Titles

### Formula:
`[Main Keyword] - [Benefit/Action] | HAL Express`

### Examples:
```
✅ Good:
"ຕິດຕາມພັດສະດຸ - Track Your Parcel in Real-Time | HAL Express"
"ສົ່ງພັດສະດຸໄວ ແລະ ປອດໄພ | HAL Express Delivery Service"
"COD Service - ບໍລິການເກັບເງິນປາຍທາງ | HAL Express"

❌ Bad:
"Home"
"Page 1"
"Dashboard"
```

---

## 📝 Writing Good Descriptions

### Formula:
`[What] + [Benefit] + [Call to Action]`

### Examples:
```
✅ Good:
"ຕິດຕາມສະຖານະພັດສະດຸຂອງທ່ານໄດ້ທັນທີ. Track your parcel status in real-time with HAL Express. Fast, reliable, and secure delivery service in Laos."

❌ Bad:
"This is the tracking page"
"Welcome to HAL Express"
```

---

## 🖼️ Image Alt Text

### Formula:
`[What's in the image] + [Context/Location]`

### Examples:
```vue
<!-- Good -->
<img src="delivery.jpg" alt="HAL Express delivery vehicle in Vientiane">
<img src="parcel.jpg" alt="Secure parcel packaging for express delivery">
<img src="staff.jpg" alt="HAL Express customer service team at office">

<!-- Bad -->
<img src="image1.jpg" alt="image">
<img src="photo.jpg">
```

---

## 🔗 Internal Linking

Link to other pages using descriptive text:

```vue
<!-- Good -->
<router-link to="/track">ຕິດຕາມພັດສະດຸຂອງທ່ານ</router-link>
<router-link to="/cod">ເບິ່ງລາຍລະອຽດບໍລິການ COD</router-link>

<!-- Bad -->
<router-link to="/track">Click here</router-link>
<router-link to="/cod">Read more</router-link>
```

---

## 📊 Essential URLs to Check

After deploying, verify these work:

```
✓ https://YOUR-DOMAIN.com/robots.txt
✓ https://YOUR-DOMAIN.com/sitemap.xml
✓ View page source for meta tags
```

---

## 🛠️ Tools Checklist

### Required (Free)
- [ ] Google Search Console: https://search.google.com/search-console
- [ ] Google Business Profile: https://www.google.com/business/
- [ ] PageSpeed Insights: https://pagespeed.web.dev

### Optional (Free)
- [ ] Google Analytics: https://analytics.google.com
- [ ] Bing Webmaster Tools: https://www.bing.com/webmasters

---

## 📱 Social Media Setup

### Facebook Page
- Create business page
- Add description with keywords
- Link to website
- Post regularly

### Google Business Profile
- Add accurate address
- Add photos
- Respond to reviews
- Keep hours updated

---

## ⏱️ Weekly SEO Tasks (15 minutes)

```
Monday:
[ ] Check Google Search Console for errors
[ ] Review traffic in Analytics

Wednesday:
[ ] Post on Facebook
[ ] Respond to any reviews

Friday:
[ ] Check for broken links
[ ] Plan next week's content
```

---

## 🎨 Content Creation Template

When creating a new page or blog post:

```markdown
# [Title with Primary Keyword]

[Introduction paragraph with keyword - 2-3 sentences]

## [Section Heading with Secondary Keyword]

[Content with natural keyword usage]

### [Subsection]

[More detailed content]

- Bullet point
- Another point
- Third point

[Call to action with link]
```

---

## 🚨 Emergency Checklist

If something's not working:

```
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R)
3. Check if site is live
4. Verify file uploaded correctly
5. Check browser console for errors (F12)
6. Wait 24 hours (some changes take time)
```

---

## 📈 Success Metrics

Track these monthly:

```
[ ] Organic traffic (from Google Analytics)
[ ] Keyword rankings (from Search Console)
[ ] Page views per session
[ ] Average session duration
[ ] Bounce rate
[ ] Conversion rate
```

---

## 💡 Quick Tips

1. **Use keywords naturally** - Don't force them
2. **Write for humans first** - Then optimize for search engines
3. **Be patient** - SEO takes 3-6 months to show results
4. **Keep content fresh** - Update regularly
5. **Focus on user experience** - Fast, mobile-friendly, easy to navigate

---

## 🆘 Need Help?

### SEO Issues
- Check SEO_GUIDE.md for detailed explanations
- Check IMPLEMENTATION_GUIDE.md for step-by-step instructions

### Technical Issues
- Check browser console (F12)
- Verify deployment
- Test in incognito mode

### Questions?
- Google Search Central Help: https://support.google.com/webmasters
- Stack Overflow: https://stackoverflow.com/questions/tagged/seo

---

**Remember**: Good SEO is about providing value to your users. Focus on helping your customers find and use your services easily, and the rankings will follow! 🚀
