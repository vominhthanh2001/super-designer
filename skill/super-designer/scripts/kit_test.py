#!/usr/bin/env python3
"""Does the kit do what it promises, in Chrome and in Safari's engine? Run after touching kit/kit.js or kit/kit.css."""

from __future__ import annotations

import functools
import http.server
import shutil
import sys
import tempfile
import threading
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import benchmark_core  # noqa: E402

HEAD = "<!doctype html><html lang=vi><meta charset=utf-8><meta name=viewport content='width=device-width,viewport-fit=cover'><title>t</title><link rel=stylesheet href=kit.css>"
STORE = "const shop=kit.store('t',()=>({due:kit.day(2),items:[{id:1,name:'Diều <b>sáo</b>',left:3},{id:2,name:'Diều cánh cốc',left:0}],orders:[]}));"
SHOP = HEAD + """<input id=q data-do=find data-live placeholder=tim><ul id=list></ul>
<form data-do=order><label>Tên <input name=who required></label><label>Điện thoại <input name=phone type=tel required></label>
<label>Ngày <input name=day type=date required id=day></label><fieldset><label><input type=radio name=pay value=a required>A</label><label><input type=radio name=pay value=b required>B</label></fieldset><button>Đặt</button></form>
<button data-open="#d">Mở</button><dialog id=d><button data-do=del data-id=2>Xóa trong hộp</button><button data-close>Đóng</button></dialog><p id=out></p><canvas id=c style="width:200px;height:100px"></canvas>
<script src=kit.js></script><script>""" + STORE + """
let q='',frames=0; day.min=kit.day(1);
const paint=kit.view('#list',()=>kit.html`${shop.state.items.filter(i=>kit.has(i.name,q)).map(i=>kit.html`<li data-key=${i.id}><input aria-label=g value="${i.note||''}"> ${i.name} ${i.left?i.left:'Hết'} <button data-do=take data-id=${i.id}>Lấy</button><details><summary>x</summary>y</details></li>`)}`,shop);
kit.act({find({value}){q=value;paint()},take({id}){shop.change(s=>s.items.find(i=>i.id==id).left--)},
 del({id}){kit.say('Đã xóa',shop.change(s=>{s.items=s.items.filter(i=>i.id!=id)}))},
 async order(f){await new Promise(r=>setTimeout(r,600));shop.change(s=>s.orders.push({...f,id:s.orders.length+1}));out.textContent='Đã nhận '+f.who}});
kit.canvas('#c',(g,w,h,t)=>{frames++;g.clearRect(0,0,w,h);g.fillRect(t*10%w,0,9,9)});
</script>"""
ADMIN = HEAD + "<ol id=o></ol><script src=kit.js></script><script>" + STORE + "kit.view('#o',()=>kit.html`${shop.state.orders.map(o=>kit.html`<li>${o.who} · ${kit.date(o.day)}</li>`)}`,shop)</script>"


def drive(ctx, base: str) -> None:
    page, desk = ctx.new_page(), ctx.new_page()
    bad: list[str] = []
    for p in (page, desk):
        p.on("pageerror", lambda e: bad.append(str(e)))
    desk.goto(base + "admin.html")
    page.goto(base + "index.html")
    page.bring_to_front()
    js = page.evaluate
    # words are escaped, days are local, search does not need accents
    assert js("document.querySelectorAll('#list b').length") == 0 and "<b>" in page.inner_text("#list")
    assert js("kit.iso(new Date(2026,0,2,3,0))") == "2026-01-02" and js("kit.day(1,'2026-02-28')") == "2026-03-01" and js("kit.daysTo(kit.day(5))") == 5
    assert js("kit.date('2026-12-27')") == "Chủ Nhật, 27/12", js("kit.date('2026-12-27')")
    assert js("kit.money(1250000)").replace("\xa0", " ") == "1.250.000 ₫"
    page.fill("#q", "dieu canh")
    assert page.locator("#list li").count() == 1
    page.fill("#q", "")
    # a repaint keeps what someone is typing and what they opened
    page.locator("#list input").first.fill("đang gõ")
    page.locator("#list summary").first.click()
    page.locator("#list input").first.focus()
    js("void shop.change(s=>{s.items[1].left=5})")
    assert page.locator("#list input").first.input_value() == "đang gõ" and js("document.activeElement.value") == "đang gõ" and js("document.querySelector('#list details').open")
    assert "5" in page.locator("#list li").nth(1).inner_text()
    page.locator("#list [data-do=take]").first.click()
    assert js("shop.state.items[0].left") == 2
    # a form says what is wrong in the page's language, in place, and only then lets go; twice pressed is once ordered
    page.click("form button")
    assert page.locator(".kit-wrong").count() == 4 and js("document.activeElement.name") == "who", page.locator(".kit-wrong").all_inner_texts()
    page.fill("[name=who]", "Bà Tư")
    assert page.locator(".kit-wrong").count() == 3
    page.fill("[name=phone]", "0912")
    page.fill("[name=day]", js("kit.day(0)"))
    page.check("[name=pay][value=b]")
    page.click("form button")
    assert page.locator(".kit-wrong").count() == 2 and "10 số" in page.locator(".kit-wrong").first.inner_text()
    page.fill("[name=phone]", "0912 345 678")
    page.fill("[name=day]", js("kit.day(3)"))
    js("for(let i=0;i<3;i++)document.querySelector('form button').click()")
    page.wait_for_function("out.textContent.includes('Bà Tư')")
    page.wait_for_timeout(700)
    assert js("shop.state.orders.length") == 1, js("JSON.stringify(shop.state.orders)")
    desk.wait_for_function("document.querySelectorAll('#o li').length===1", timeout=4000)  # the other side sees it without a reload
    # typing a date is one change, not eight; a far day carries its year
    js("document.body.insertAdjacentHTML('beforeend','<label>L <input id=late type=date data-do=late></label>');window.got=[];kit.act({late:({value})=>got.push(value)})")
    page.evaluate("""() => { for (const v of ['0002-02-01','0202-02-01','2027-02-01']) { late.value = v; late.dispatchEvent(new Event('change', { bubbles: true })); } }""")
    page.wait_for_timeout(1100)
    assert js("got.join()") == "2027-02-01" and "2035" in js("kit.date('2035-01-01')") and "20" not in js("kit.date(kit.day(1))").split("/")[-1], js("got.join()")
    # the offer to undo can be pressed although a dialog is open, and goes away when something newer happens
    page.click("[data-open]")
    page.click("#d [data-do=del]")
    assert js("shop.state.items.length") == 1
    page.click(".kit-say button")
    assert js("shop.state.items.length") == 2 and page.locator(".kit-say").inner_text() == ""
    page.click("#d [data-do=del]")
    js("void shop.change(s=>{s.items[0].left=9})")
    assert page.locator(".kit-say").inner_text() == "" and js("shop.state.items.length") == 1
    page.click("#d [data-close]")
    assert js("d.open") is False and js("document.activeElement.dataset.open") == "#d"
    # the answer replaces confirm()
    js("void kit.ask('Hủy đơn?').then(a=>window.said=a)")
    page.click(".kit-ask [value=yes]")
    page.wait_for_function("window.said===true")
    n = js("frames")
    page.wait_for_timeout(300)
    assert js("frames") > n + 4
    page.reload()
    assert js("shop.state.orders.length") == 1 and not bad, bad


def quiet(ctx, base: str) -> None:
    """No storage, less motion: the page still opens and shows one finished picture."""
    ctx.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('denied')}})")
    page = ctx.new_page()
    bad: list[str] = []
    page.on("pageerror", lambda e: bad.append(str(e)))
    page.goto(base + "index.html")
    page.locator("#list [data-do=take]").first.click()
    page.wait_for_timeout(400)
    n = page.evaluate("frames")
    page.wait_for_timeout(300)
    assert page.evaluate("shop.state.items[0].left") == 2 and page.evaluate("frames") == n and n > 0 and not bad, (n, bad)
    page.evaluate("void shop.change(s=>s.orders.push({who:'Bà Tư',day:kit.day(1)}))")
    page.goto(base + "admin.html")  # nothing may be stored, yet the next page knows
    assert "Bà Tư" in page.inner_text("#o"), page.inner_text("#o")


def main() -> int:
    from playwright.sync_api import sync_playwright

    with tempfile.TemporaryDirectory() as tmp:
        for f in ("kit.js", "kit.css"):
            shutil.copy(HERE.parent / "kit" / f, tmp)
        (Path(tmp) / "index.html").write_text(SHOP, encoding="utf-8")
        (Path(tmp) / "admin.html").write_text(ADMIN, encoding="utf-8")

        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a):  # noqa: ANN002
                pass

        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=tmp))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{srv.server_port}/"
        done = []
        with sync_playwright() as p:
            for engine in ("chrome", "webkit"):
                kit, opts, why = benchmark_core.engine_launch(p, engine)
                if why:
                    print(f"[NOTE] not tried in {engine}: {why}")
                    continue
                b = kit.launch(**opts)
                drive(b.new_context(), base)
                quiet(b.new_context(reduced_motion="reduce"), base)
                b.close()
                done.append(engine)
        srv.shutdown()
    print(f"SELF-TEST PASSED: kit ({', '.join(done)}): store, repaint, forms, dialogs, undo, two tabs, no storage, less motion.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
