"""Rebuild the demo snapshot from the repository's historical screen and Cloudinary inventory."""
import json
from pathlib import Path
from urllib.parse import quote
root=Path(__file__).resolve().parents[1]
groups={}
for line in (root/'recovery/cloudinary-asset-inventory.txt').read_text().splitlines():
    group,*items=line.split()
    groups[group]=sorted([(int(v),n) for v,n in (x.split(':',1) for x in items)])
def urls(group):
    return ['https://res.cloudinary.com/dbs7ev5az/image/upload/v'+str(v)+'/'+quote('Nike Clone/Products/'+group+'/'+n) for v,n in groups.get(group,[])]
# Names, subtitles, prices, labels: 2024-12-25 Preview Releases.png (commit 2290af5).
# Colors: visually observed from corresponding recovered thumbnails, not official colorway names.
# Category and sizes: demo reconstruction, not actual availability.
rows=[
(1,'Jordan',"Men's T-Shirt",42,'Jordan','Tops & T-Shirts','', '', '', ['White'],1,'Men','adult'),
(2,'Nike Court Legacy',"Little Kids' Shoes",45,'Nike','Shoes','Best Seller', '', 'Extra 30% w/ BFRIDAY',['White','Blue','Pink','Grey','Yellow','Green'],3,'','little'),
(3,'Nike Court Legacy',"Little Kids' Shoes",45,'Nike','Shoes','Best Seller', '', 'Extra 30% w/ BFRIDAY',['White','Black','Blue','Pink','Red','Brown'],4,'','little'),
(4,"Air Jordan 11 Retro 'Legend Blue'","Big Kids' Shoes",185,'Jordan','Shoes','Just In','','',['White','Blue','Black'],1,'','big'),
(5,'Jordan Essentials',"Men's Fleece Pullover Hoodie",88,'Jordan','Hoodies & Pullovers','Best Seller','','',['Green','Black','Red','White','Blue','Brown'],3,'Men','adult'),
(6,'Jordan Essentials',"Men's Fleece Pants",80,'Jordan','Pants & Tights','Best Seller','','',['Green','Black','Red','White','Blue','Brown'],3,'Men','adult'),
(7,'Jordan Jumpman Chimney',"Men's Long-Sleeve T-Shirt",42,'Jordan','Tops & T-Shirts','','','',['Black'],1,'Men','adult'),
(8,'Jordan Air',"Men's T-Shirt",29,'Jordan','Tops & T-Shirts','Best Seller','14% off','',['Black','Red','Grey','White','Green','Brown'],5,'Men','adult'),
(9,'Jordan Flight Base',"Men's Tees (2-Pack)",36,'Jordan','Tops & T-Shirts','','13% off','',['White','Black'],2,'Men','adult'),
(10,'Jordan Flight Base',"Men's Tees (2-Pack)",36,'Jordan','Tops & T-Shirts','','13% off','',['White'],1,'Men','adult'),
(11,'Nike Court Legacy',"Big Kids' Shoes",55,'Nike','Shoes','','','Extra 30% w/ BFRIDAY',['White','Black','Blue'],5,'','big'),
(12,'Jordan Everyday Essentials','Holiday Crew Socks (1 Pair)',18,'Jordan','Accessories & Equipment','','','',['Green','Black','Red','White','Blue','Brown'],3,'','socks'),
]
size_sets={'adult':['XS','S','M','L','XL','XXL'],'little':['10C','11C','12C','13C','1Y','2Y','3Y'],'big':['3.5Y','4Y','4.5Y','5Y','5.5Y','6Y','6.5Y','7Y'],'socks':['S','M','L']}
out=[]
for num,name,sub,price,brand,category,label,discount,promo,colors,historical_color_count,gender,size_group in rows:
    n=f'{num:02d}'
    variants=sorted({k.split('/')[2] for k in groups if k.startswith(n+'/additional/')},key=int)
    if num==2: variants=['01','0','02']  # main is the multicolor variation
    additional=[]
    for variant in variants:
        prefix=n+'/additional/'+variant
        thumb=urls(prefix+'/thumbnail')
        gallery=urls(prefix+'/gallery')
        # 02/01 and 16/02 have gallery images stored under thumbnail. Earliest upload matched the thumbnail visually.
        if len(thumb)>1 and not gallery: thumb,gallery=thumb[:1],thumb[1:]
        assert len(thumb)==1 and gallery
        additional.append({'thumbnail':thumb[0],'gallery':gallery})
    highlight=[]
    for key in sorted(k for k in groups if k.startswith(n+'/highlight/')):
        highlight.extend({'title':'Product detail','text':'Recovered original detail image.','image':u} for u in urls(key))
    sizes=size_sets[size_group]
    if num==8: sizes=['XS','S','M','L','XL','XXL','3XL','4XL']  # Preview Product.png
    product={
        'productId':num,'sortOrder':num-1,'productName':name,'productDescription':sub,'priceUSD':price,'brandName':brand,
        'description':f'{name} — {sub}. Product imagery and archived price from the original portfolio demo; availability is illustrative.',
        'categories':[category],'promotionTags':['Sale'] if discount or promo else [],'discountLabel':discount,'promoLabel':promo,
        'labels':{'ecoFriendly':label},
        'images':{'main':urls(n+'/main')[0],'thumbnailImages':urls(n+'/thumbnailImages'),'additional':additional},
        'details':{
            'sizes':sizes,'availableColors':colors,'colorDescription':' / '.join(colors),'styleCode':'',
            'targetGender':gender,'kidGender':'','kidsAge': [{'min':3,'max':7}] if size_group=='little' else [{'min':7,'max':15}] if size_group=='big' else [],
            'activityType':'Lifestyle','idealFor':'Cold Weather' if num in (5,6,12) else '',
            'highlight':highlight},
        'recoveryStatus':'reconstructed-demo','sourceNote':f'Historical screenshot: name, subtitle, USD {price}, label, promo and {historical_color_count} color count. Cloudinary group {n}: gallery/thumb images. Color/filter grouping and availability demo; original Mokky ID, style and exact stock unknown. Actual gallery variants: {len(additional)}.'
    }
    if num==8:
        product['description']='Minimal chest graphic on a relaxed tee, shown in the original project detail screenshot. Archived price; available sizes illustrative.'
        product['sourceNote']+=' Detail screenshot shows sizes XS–4XL and example White/Black style DM3182-100; style is not assigned to other colorways.'
    out.append(product)
(root/'content-fallback/products.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(f'{len(out)} products, {sum(len(x["images"]["additional"]) for x in out)} variants; {sum(len(x["images"]["additional"])+sum(len(v["gallery"]) for v in x["images"]["additional"])+1+len(x["images"]["thumbnailImages"])+len(x["details"]["highlight"]) for x in out)} references')
