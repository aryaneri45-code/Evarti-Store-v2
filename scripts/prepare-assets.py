"""Vendor only image assets already supplied in the design exports."""
from pathlib import Path
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
import urllib.request, json, re
root=Path(__file__).resolve().parent.parent
class Parser(HTMLParser):
 def __init__(self): super().__init__();self.images=[]
 def handle_starttag(self, tag, attrs):
  d=dict(attrs)
  if tag=='img' and d.get('alt','').lower()!='evarti' and d.get('src','').startswith('https'):self.images.append(d['src'])
  for u in re.findall(r"url\(['\"]?(https[^'\")]+)",d.get('style','')):self.images.append(u)
def images(folder,page):
 p=Parser();p.feed((root/folder/'stitch_evarti_store_platform'/page/'code.html').read_text());return list(dict.fromkeys(p.images))
desktop='design_destop_evarti_store';mobile='design_mobile_evarti_store'
sets={'home':images(desktop,'beranda_evarti_store_desktop'),'product':images(desktop,'katalog_produk_digital_desktop'),'event':images(desktop,'evarti_goes_to_jadwal_booth_desktop'),'service':images(desktop,'layanan_tambahan_bantuan_desktop'),'mobile':images(mobile,'beranda_evarti_store')}
manifest={};jobs=[]
for k,urls in sets.items():
 manifest[k]=[]
 for i,u in enumerate(urls):
  name=f'{k}-{i}.webp';manifest[k].append('/assets/img/'+name);jobs.append((name,u))
def download(job):
 name,u=job;out=root/'frontend/assets/img'/name
 try:
  if not out.exists():
   data=urllib.request.urlopen(u,timeout=40).read();out.write_bytes(data)
  return name,out.stat().st_size
 except Exception as e:return name,str(e)
with ThreadPoolExecutor(max_workers=8) as pool:
 for result in pool.map(download,jobs): print(result)
(root/'frontend/assets/js/images.json').write_text(json.dumps(manifest,indent=2))
(root/'docs/asset-sources.json').write_text(json.dumps(sets,indent=2))
