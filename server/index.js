import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { readFile } from 'fs/promises';
import { ZenEngine } from '@gorules/zen-engine';
import dotenv from 'dotenv';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

/** 1) 预加载 JDM（也可做缓存+热更新） */
const jdmPath = path.join(__dirname, 'decisions', 'shipping-fee.json');
const jdm = JSON.parse(await readFile(jdmPath, 'utf-8'));

/** 2) 创建引擎实例并编译决策 */
const engine = new ZenEngine();
const decision = await engine.createDecision(jdm);

/** 3) API：评估决策 */
app.post('/api/evaluate/shipping-fee', async (req, res) => {
  try {
    const input = req.body; // { country, amount }
    console.log(input)

    const result = await decision.evaluate(input); // { shippingFee, freeShipping }
    res.json({ ok: true, input, result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err?.message || 'evaluation failed' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Express listening on http://localhost:${PORT}`));
