# biof — зургийн host (Cloudflare R2)

Шинэ зураг, GIF, видео, дуунууд Supabase-ийн оронд **Cloudflare R2** (`img.biof.site`) дээр хадгалагдана.
Үнэгүй: 10GB хадгалах, татахад (egress) **төлбөргүй**. Хуучин файлууд Supabase дээрээ үлдэж, хэвийн ажиллана.
`img.biof.site` ажиллахгүй үед сайт автоматаар Supabase руу хуулна. Тиймээс тохируулаагүй ч юу ч эвдрэхгүй.

## Тохируулах (нэг удаа, ~10 минут)
1. **Cloudflare бүртгэл** үүсгэнэ (dash.cloudflare.com, үнэгүй). `biof.site` домэйнээ Cloudflare-д нэмнэ
   (Add a site → Free). Домэйн бүртгэсэн газраа nameserver-ээ Cloudflare-ийнхаар солино. GitHub Pages хэвийн ажиллана.
2. **R2-г идэвхжүүлнэ:** Cloudflare → R2 → "Enable R2" (үнэгүй хязгаартай, карт асууж магадгүй, гэхдээ 10GB хүртэл төлбөргүй).
3. **API токен:** My Profile → API Tokens → Create Token → "Edit Cloudflare Workers" загвар → Account Resources: өөрийн бүртгэл,
   Zone Resources: biof.site → Create. Мөн Account ID-гаа (Workers & Pages хуудасны баруун талд) хуулна.
4. **GitHub → Settings → Secrets and variables → Actions → New repository secret:**
   - `CLOUDFLARE_API_TOKEN` = 3-р алхмын токен
   - `CLOUDFLARE_ACCOUNT_ID` = Account ID
5. GitHub → Actions → **"Deploy image host (Cloudflare R2)"** → Run workflow. Ногоон болбол бэлэн.
   Шалгах: https://img.biof.site/health → `ok`.

Нууц түлхүүр Worker дотор байхгүй: хэрэглэгчийг Supabase-ийн нэвтрэх токеноор шалгадаг.
Хүн зөвхөн өөрийн хавтсанд хуулж, устгана (админ бүгдийг). Нэг файл 15MB, нэг хүн 80MB / 80 файл хүртэл.
HTML, SVG зэрэг аюултай төрлийг хүлээж авахгүй.
