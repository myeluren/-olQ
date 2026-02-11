import { createWorker } from 'tesseract.js';

/**
 * 解析图片文字
 * @param {string} imagePath 
 * @returns {Promise<string>}
 */
export const performOCR = async (imagePath) => {
  const worker = await createWorker('chi_sim+eng');
  const { data: { text } } = await worker.recognize(imagePath);
  await worker.terminate();
  return text;
};

/**
 * 从文本中提取任务信息
 * 包含：展示图(由外部处理)、任务标题、任务状态、任务开始时间、截至时间
 * @param {string} text 
 * @returns {object|null}
 */
export const parseTaskInfo = (text) => {
  // 简单的正则表达式提取，实际应用中可能需要更复杂的 NLP 或多模式匹配
  // 这里做一个基础演示
  
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  let title = '';
  let status = '待创作';
  let startTime = '';
  let endTime = '';
  
  // 查找时间格式 (如 2024-01-01 或 01/01)
  const dateRegex = /(\d{4}[-/]\d{1,2}[-/]\d{1,2})|(\d{1,2}[-/]\d{1,2})/g;
  const dates = text.match(dateRegex) || [];
  
  if (dates.length >= 1) {
    startTime = dates[0];
    endTime = dates[1] || dates[0]; // 如果只有一个日期，假设是截止日期
  }
  
  // 查找状态
  const statusEnum = ['待发货', '商家已发货', '待创作', '已结束'];
  for (const s of statusEnum) {
    if (text.includes(s)) {
      status = s;
      break;
    }
  }
  
  // 标题通常是第一行或较长的一行
  title = lines.find(line => line.length > 5 && !dateRegex.test(line)) || lines[0] || '未知任务';

  // 校验必填项
  const missingInfo = [];
  if (!title || title === '未知任务') missingInfo.push('任务标题');
  if (!startTime) missingInfo.push('任务开始时间');
  if (!endTime) missingInfo.push('截止时间');
  
  if (missingInfo.length > 0) {
    return { error: `缺少以下信息: ${missingInfo.join('、')}` };
  }

  return {
    title,
    status,
    startTime,
    endTime,
  };
};
