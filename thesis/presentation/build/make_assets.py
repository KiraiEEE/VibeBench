"""Visual assets for the deck: a dark code-texture background, a logo strip cropped from the
user's AI-tools image (icons and names only, no grades), and the opencode banner."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random

random.seed(7)
W, H = 1920, 1080
NAVY = (32, 42, 54)

code = r'''public interface PaymentGateway {
    Receipt charge(Order order, Money amount);
    void refund(Receipt receipt);
}

public class OrderService {                      // SRP: one reason to change?
    private final PaymentGateway gateway;
    private final Inventory inventory;

    public Receipt checkout(Order order) {
        switch (order.type()) {                   // OCP: edited for every new variant
            case STANDARD -> ship(order);
            case EXPRESS  -> shipExpress(order);
            case DIGITAL  -> deliver(order);
        }
        return gateway.charge(order, order.total());
    }
}

class ReadOnlyList<E> extends ArrayList<E> {
    @Override public boolean add(E e) {           // LSP: refused bequest
        throw new UnsupportedOperationException();
    }
}

def detect_cycles(graph):                         # DIP: Tarjan, new cycles only
    index, low, stack, sccs = {}, {}, [], []
    for v in graph:
        if v not in index:
            strongconnect(v, index, low, stack, sccs)
    return [c for c in sccs if len(c) > 1]

precision = tp / (tp + fp)
recall_w  = (tp * Nf / nf) / (tp * Nf / nf + fn * Nu / nu)
real_rate = flag_rate * precision
'''.splitlines()

font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 22)
img = Image.new("RGB", (W, H), NAVY)
d = ImageDraw.Draw(img)
y = 30
lines = code * 3
x0 = 980
for i, line in enumerate(lines):
    if y > H:
        break
    col = (52, 66, 82)
    if "//" in line or "#" in line:
        col = (44, 96, 88)
    d.text((x0, y), line, font=font, fill=col)
    y += 31
# fade the code towards the left so text on the left stays readable
fade = Image.new("L", (W, H), 0)
fd = ImageDraw.Draw(fade)
for x in range(W):
    a = int(255 * max(0.0, min(1.0, (x - 700) / 700)))
    fd.line([(x, 0), (x, H)], fill=a)
base = Image.new("RGB", (W, H), NAVY)
img = Image.composite(img, base, fade)
img.save("img/bg_code.png")

# full-width variant, faint everywhere (for the thank-you slide)
img2 = Image.new("RGB", (W, H), NAVY)
d2 = ImageDraw.Draw(img2)
y = 20
for line in lines:
    if y > H:
        break
    d2.text((120, y), line, font=font, fill=(44, 56, 70))
    d2.text((1000, y + 15), line, font=font, fill=(44, 56, 70))
    y += 31
img2.save("img/bg_code_full.png")

# logo strip from the user's AI-tools image: icons and names only
src = Image.open("userpics/1734713588141.png").convert("RGB")
strip = src.crop((20, 282, 1259, 492))
strip.save("img/ai_tools_strip.png")

# opencode banner, trimmed of the outer frame
oc = Image.open("userpics/2c2c3389-c647-405c-a499-f80e4d521277.png").convert("RGB")
oc.crop((120, 120, 1160, 520)).save("img/opencode_banner.png")
print("assets ok")
