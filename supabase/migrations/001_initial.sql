-- ============================================================
-- 001_initial: 建表 + 触发器 + RLS
-- ============================================================

-- 1. profiles 表
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  credits INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. generations 表
CREATE TABLE IF NOT EXISTS public.generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  options JSONB NOT NULL,
  subject TEXT NOT NULL,
  extra_requirements TEXT DEFAULT '',
  assembled_prompt TEXT NOT NULL,
  image_url TEXT,
  image_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_generations_user_id ON public.generations(user_id);
CREATE INDEX idx_generations_created_at ON public.generations(created_at);

-- 3. credit_ledger 表
CREATE TABLE IF NOT EXISTS public.credit_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  generation_id UUID REFERENCES public.generations(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_credit_ledger_user_id ON public.credit_ledger(user_id);

-- ============================================================
-- 注册触发器：自动创建 profiles 并赠送 5 积分
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, credits)
  VALUES (NEW.id, NEW.email, 5);

  INSERT INTO public.credit_ledger (user_id, amount, reason)
  VALUES (NEW.id, 5, '注册赠送');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- RLS 策略
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

ALTER TABLE public.generations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own generations"
  ON public.generations FOR SELECT
  USING (auth.uid() = user_id);

ALTER TABLE public.credit_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own credit ledger"
  ON public.credit_ledger FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- 扣分函数（事务安全）
-- ============================================================
CREATE OR REPLACE FUNCTION public.deduct_credit(
  p_user_id UUID,
  p_amount INTEGER,
  p_reason TEXT,
  p_generation_id UUID DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  UPDATE public.profiles
  SET credits = credits + p_amount
  WHERE id = p_user_id AND credits + p_amount >= 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION '积分不足或用户不存在';
  END IF;

  INSERT INTO public.credit_ledger (user_id, amount, reason, generation_id)
  VALUES (p_user_id, p_amount, p_reason, p_generation_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Storage bucket（需在 Supabase Dashboard 手动创建）
-- bucket 名: generated-images
-- 访问权限: 私有（private）
-- ============================================================
