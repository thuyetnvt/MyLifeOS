
# MyLifeOS - AI Personal Dashboard Task Roadmap

## Muc tieu project

Xay dung mot web app ca nhan kieu "tro ly dieu hanh cuoc song" de vua dung hang ngay, vua lam portfolio/CV. App gom dashboard, todo/deadline, quan ly tien, habit tracker, AI notes, va profile ca nhan public.

## Stack de xuat

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth, Database, Storage
- OpenAI API
- Recharts cho bieu do
- Lucide React cho icon

## Phase 1 - Setup project

- [x] Tao thu muc project `MyLifeOS`
- [x] Tao cau truc Next.js co ban
- [x] Tao Tailwind config
- [x] Tao layout dashboard ban dau
- [x] Tao README cho project
- [x] Tao file env mau
- [ ] Chay `npm install`
- [ ] Chay `npm run dev`
- [ ] Push code len GitHub

## Phase 2 - Giao dien chinh

- [x] Tao sidebar navigation
- [x] Tao dashboard overview
- [x] Tao trang Tasks
- [x] Tao trang Finance
- [x] Tao trang Habits
- [x] Tao trang Notes AI
- [x] Tao trang Profile
- [x] Lam responsive mobile hoan chinh
- [x] Them dark mode
- [x] Them loading, empty, error states

## Phase 3 - Auth nguoi dung

- [ ] Tao Supabase project
- [ ] Bat Supabase Auth
- [x] Tao trang login
- [x] Tao trang register
- [x] Tao nut logout
- [x] Chan route dashboard neu chua login
- [x] Luu user profile vao bang `profiles`

## Phase 4 - Database Supabase

- [x] Viet schema SQL mau
- [x] Tao bang `profiles`
- [x] Tao bang `tasks`
- [x] Tao bang `transactions`
- [x] Tao bang `budgets`
- [x] Tao bang `habits`
- [x] Tao bang `habit_logs`
- [x] Tao bang `notes`
- [x] Tao bang `documents`
- [x] Tao bang `projects`
- [x] Bat Row Level Security
- [x] Viet policy user chi xem/sua du lieu cua chinh ho

Phase 4 note: schema da san sang trong supabase/schema.sql; can copy vao Supabase SQL Editor sau khi tao project that.

## Phase 5 - Dashboard tong quan

- [x] Hien thi daily brief mau
- [x] Hien thi card task hom nay
- [x] Hien thi card chi tieu thang
- [x] Hien thi card habit streak
- [x] Hien thi card AI notes
- [x] Ket noi du lieu that tu Supabase
- [x] Tao quick action them task, expense, habit, note
- [x] Tao AI Daily Brief bang OpenAI API

## Phase 6 - Todo + Deadline thong minh

- [ ] Tao form them task
- [ ] Task co title, description, status, priority, deadline, category
- [ ] Hien thi danh sach task tu database
- [ ] Loc task: All, Today, Upcoming, Overdue, Completed
- [ ] Sap xep theo deadline
- [ ] Sap xep theo priority
- [ ] Doi trang thai todo, doing, done
- [ ] Sua task
- [ ] Xoa task
- [ ] Tinh priority score theo deadline va priority
- [ ] Thong ke so task hoan thanh theo ngay

## Phase 7 - Quan ly tien ca nhan

- [x] Tao form them giao dich
- [x] Giao dich co type, amount, category, note, date
- [x] Hien thi danh sach giao dich
- [x] Tinh tong thu thang nay
- [x] Tinh tong chi thang nay
- [x] Tinh so du
- [x] Tao category: Food, Transport, Study, Entertainment, Bills, Shopping, Other
- [x] Ve bieu do chi tieu theo category
- [ ] Ve bieu do thu/chi theo thang
- [x] Tao budget theo category
- [x] Canh bao khi vuot budget

## Phase 8 - Habit tracker

- [x] Tao form them habit
- [x] Habit co name, color, target_frequency
- [x] Hien thi danh sach habit
- [x] Check-in habit moi ngay
- [x] Bo check-in neu bam nham
- [x] Tinh streak lien tiep
- [x] Tinh completion rate theo tuan
- [x] Tao calendar heatmap
- [x] Hien thi habit tot nhat trong tuan
- [x] Hien thi habit bi bo nhieu nhat

## Phase 9 - AI Notes

- [x] Tao form them note thu cong
- [x] Hien thi danh sach note
- [x] Tim kiem note
- [x] Gan tag cho note
- [ ] Upload PDF len Supabase Storage
- [ ] Extract text tu PDF
- [x] Gui text cho OpenAI de tom tat
- [x] Hien thi ban tom tat
- [x] Tao o hoi dap tai lieu
- [ ] Luu lich su cau hoi/tra loi

Phase 9 note: upload PDF/extract PDF text is still manual-MVP; paste extracted text into Document Text until Storage/parser is wired.

## Phase 10 - AI Assistant

- [x] Tao API route goi OpenAI
- [x] Tao chat box trong dashboard
- [x] Cho AI doc du lieu tasks, habits, finance, notes
- [x] AI goi y task nen lam hom nay
- [x] AI tom tat tinh hinh tai chinh
- [x] AI goi y cai thien habit
- [x] AI ho tro lap ke hoach hoc tap

## Phase 11 - Trang Profile / Portfolio

- [x] Tao form chinh sua profile
- [x] User nhap full name, headline, bio, avatar, skills, social links
- [x] Tao section projects
- [x] Them project: title, description, tech stack, github url, demo url, image
- [ ] Tao timeline ky nang
- [ ] Tao blog/post co ban
- [x] Tao public profile route `/u/[username]`
- [x] Cho bat/tat public project
- [x] Lam giao dien profile dep de khoe CV

## Phase 12 - Analytics

- [x] Thong ke task hoan thanh theo ngay
- [x] Thong ke productivity theo tuan
- [x] Thong ke chi tieu theo thang
- [x] Thong ke habit streak
- [x] Tao Life Score
- [x] Hien thi bieu do tong quan
- [x] Tao bao cao tuan
- [x] Tao bao cao thang

## Phase 13 - Polish UI

- [ ] Them toast notification
- [ ] Them confirm dialog khi xoa
- [x] Kiem tra responsive mobile
- [ ] Lam animation nhe
- [x] Toi uu spacing
- [x] Toi uu typography
- [x] Toi uu accessibility

## Phase 14 - Deploy

- [ ] Deploy len Vercel
- [x] Ket noi bien moi truong
- [ ] Kiem tra Supabase production
- [x] Test login/register
- [ ] Test CRUD task
- [x] Test CRUD finance
- [x] Test habit tracker
- [x] Test AI features
- [x] Test public profile link

Phase 14 note: DEPLOYMENT.md is ready; actual Vercel deploy requires GitHub/Vercel/Supabase credentials.

## Phase 15 - README/CV

- [x] Viet README project ban dau
- [ ] Them screenshot
- [ ] Them demo link
- [x] Viet mo ta feature
- [x] Viet tech stack
- [x] Viet database schema
- [x] Viet cach chay local
- [x] Viet future improvements

## Thu tu lam khuyen nghi

1. Chay project len truoc.
2. Lam auth.
3. Ket noi Supabase database.
4. Lam CRUD Tasks.
5. Lam CRUD Finance.
6. Lam CRUD Habits.
7. Lam dashboard doc du lieu that.
8. Them AI Daily Brief.
9. Them AI Notes/PDF.
10. Lam public portfolio profile.




