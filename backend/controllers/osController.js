const asyncHandler = require('express-async-handler');
const OS = require('../models/osModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const axios = require('axios');
const mongoose = require('mongoose');
const path = require('path');
const mime = require('mime-types');

// =============================================================
// --- FUNÇÃO HELPER DE EMAIL (EmailJS para Notificações) ---
// =============================================================
const sendNotificationEmailJS = async (user, subject, message, linkUrl) => {
  if (!user || !user.email) return;

  const {
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID_NOTIFICATION,
    EMAILJS_PRIVATE_KEY
  } = process.env;

  if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID_NOTIFICATION || !EMAILJS_PRIVATE_KEY) {
    console.error('❌ EmailJS (Notificação) não configurado. Variáveis de ambiente ausentes.');
    return;
  }

  const data = {
    service_id: EMAILJS_SERVICE_ID,
    template_id: EMAILJS_TEMPLATE_ID_NOTIFICATION,
    accessToken: EMAILJS_PRIVATE_KEY,
    template_params: {
      to_email: user.email,
      to_name: user.name || 'Usuário',
      subject,
      message_line: message,
      link_url: linkUrl,
      link_text: 'Clique aqui para ver os detalhes',
    },
  };

  try {
    await axios.post('https://api.emailjs.com/api/v1.0/email/send', data, {
      headers: { 'Content-Type': 'application/json' },
    });
    console.log(`✅ Notificação (EmailJS) enviada para: ${user.email}`);
  } catch (error) {
    const errorMsg = error.response ? error.response.data : error.message;
    console.error(`❌ Erro ao enviar notificação (EmailJS) para ${user.email}:`, errorMsg);
  }
};

// =============================================================
// --- HELPER: Gerar próximo número de OS ---
// =============================================================
const getNextOSNumber = async () => {
  const currentYear = new Date().getFullYear();
  const lastOS = await OS.findOne({ osNumber: { $regex: `^${currentYear}` } })
    .sort({ osNumber: -1 });

  let nextSequential = 1;
  if (lastOS && lastOS.osNumber) {
    const lastNumber = parseInt(lastOS.osNumber.split('.')[1]);
    nextSequential = lastNumber + 1;
  }

  return `${currentYear}.${String(nextSequential).padStart(3, '0')}`;
};

// =============================================================
// createOS
// =============================================================
const createOS = asyncHandler(async (req, res) => {
  console.log('>>> Iniciando criação de OS');
  console.log('Tipo recebido no body:', req.body.type);

  const {
    title,
    type,
    description,
    generalObservations,
    serviceType,
    serviceTypeOther,
    executor,
    expectedExecutionDate
  } = req.body;

  const hasCost = req.body.hasCost === 'true';
  const costsString = req.body.costs;

  if (!title || !type || !description) {
    res.status(400);
    throw new Error('Título, Tipo e Descrição são obrigatórios.');
  }

  const osData = {
    title,
    type,
    description,
    generalObservations,
    solicitante: req.user._id,
  };

  let statusInicial;
  let usersToNotify = [];
  let notificationMessage = '';

  // --- FLUXO 1: OS de Ciência ---
  if (type.includes('[Ciência]')) {
    console.log('>>> Rota: Fluxo de Ciência');
    statusInicial = 'Aguardando Ciência';
    const admins = await User.find({ role: 'admin' });
    const approvers = await User.find({ role: 'aprovador' });
    usersToNotify = [...admins, ...approvers];
    notificationMessage = `Nova OS (${type}) "${title}" registrada por ${req.user.name} aguarda ciência.`;

  // --- FLUXO 2: OSI (Ordem de Serviço Interna) ---
  } else if (type === 'OSI - Ordem de Serviço Interna') {
    console.log('>>> Rota: Fluxo OSI');

    if (!serviceType) {
      res.status(400);
      throw new Error('O Tipo de Serviço é obrigatório.');
    }

    osData.osNumber = await getNextOSNumber();
    osData.serviceType = serviceType;
    if (serviceType === 'Outro') osData.serviceTypeOther = serviceTypeOther;
    osData.hasCost = hasCost;

    if (hasCost) {
      if (!costsString) {
        res.status(400);
        throw new Error('Detalhes de custos são obrigatórios quando "Custos Envolvidos" está marcado.');
      }
      try {
        osData.costs = JSON.parse(costsString);
      } catch (e) {
        console.error('Erro ao parsear custos:', e);
        res.status(400);
        throw new Error('Formato de custos inválido.');
      }
    }

    if (executor && mongoose.Types.ObjectId.isValid(executor)) {
      osData.executor = executor;
    } else if (executor) {
      console.warn(`Executor inválido recebido: '${executor}'. Ignorando campo.`);
    }

    if (expectedExecutionDate) osData.expectedExecutionDate = expectedExecutionDate;

    statusInicial = 'Pendente Financeiro';
    const approvers = await User.find({ role: 'aprovador' });
    const admins = await User.find({ role: 'admin' });
    usersToNotify = [...approvers, ...admins];
    notificationMessage = `Nova OSI "${title}" (${osData.osNumber}) aguarda sua aprovação financeira.`;

  // --- FLUXO 3: Fallback ---
  } else {
    console.log('>>> Rota: Fallback (Tipo antigo)');
    statusInicial = 'Pendente Financeiro';
    const approvers = await User.find({ role: 'aprovador' });
    usersToNotify = [...approvers];
    notificationMessage = `Nova OS (${type}) "${title}" aguarda sua aprovação.`;
  }

  osData.status = statusInicial;

  if (req.file) {
    osData.fileUrl = req.file.path;
    osData.cloudinary_id = req.file.filename;
  }

  const os = await OS.create(osData);
  console.log('>>> OS criada com sucesso:', os._id);

  // --- Notificações + EmailJS ---
  if (os && usersToNotify.length > 0) {
    const link = `/os/${os._id}`;
    const uniqueUsers = [...new Map(usersToNotify.map(u => [u.id, u])).values()];

    const notifications = uniqueUsers.map(user => ({
      user: user._id,
      message: notificationMessage,
      link
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
      const emailSubject = `Nova OS: ${title}`;
      const frontendUrl = process.env.FRONTEND_URL || 'https://sistema-os-app.vercel.app';
      const fullLink = `${frontendUrl}${link}`;
      for (const user of uniqueUsers) {
        sendNotificationEmailJS(user, emailSubject, notificationMessage, fullLink);
      }
    }
  }

  res.status(201).json(os);
});

// =============================================================
// getOSs
// =============================================================
const getOSs = asyncHandler(async (req, res) => {
  if (req.user.role === 'solicitante') {
    const osList = await OS.find({ solicitante: req.user._id })
      .populate('solicitante', 'name email sector')
      .sort({ createdAt: -1 });
    return res.status(200).json(osList);
  }

  if (req.user.role === 'aprovador' || req.user.role === 'admin') {
    const pendingApproval = await OS.find({ status: 'Pendente Financeiro' })
      .populate('solicitante', 'name email sector')
      .sort({ createdAt: -1 });

    const pendingAcknowledgement = await OS.find({ status: 'Aguardando Ciência' })
      .populate('solicitante', 'name email sector')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      pendingApproval,
      pendingAcknowledgement,
    });
  }

  res.status(200).json([]);
});

// =============================================================
// updateOSStatus
// =============================================================
const updateOSStatus = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;
  const osId = req.params.id;
  const os = await OS.findById(osId).populate('solicitante', 'name email');

  if (!os) {
    res.status(404);
    throw new Error('OS não encontrada.');
  }

  if (os.type.includes('[Ciência]')) {
    res.status(400);
    throw new Error('OS de Ciência não pode ser aprovada ou reprovada, apenas confirmada.');
  }

  if (os.status !== 'Pendente Financeiro') {
    res.status(400);
    throw new Error(`Esta OS não está pendente de aprovação (Status atual: ${os.status}).`);
  }

  os.status = status;
  os.aprovador = req.user._id;

  if (status === 'Reprovada' && !rejectionReason) {
    res.status(400);
    throw new Error('Justificativa é obrigatória para reprovação.');
  }
  if (rejectionReason) os.rejectionReason = rejectionReason;

  const updatedOS = await os.save();

  try {
    let message = '';
    if (status === 'Aprovada') message = `Sua OS "${updatedOS.title}" foi Aprovada.`;
    else if (status === 'Reprovada') message = `Sua OS "${updatedOS.title}" foi Reprovada.`;

    if (message && os.solicitante) {
      const link = `/os/${updatedOS._id}`;
      const frontendUrl = process.env.FRONTEND_URL || 'https://sistema-os-app.vercel.app';
      const fullLink = `${frontendUrl}${link}`;

      await Notification.create({
        user: updatedOS.solicitante._id,
        message,
        link,
      });

      if (os.solicitante.email) {
        const subject = `Atualização da OS: ${updatedOS.title} foi ${status}`;
        sendNotificationEmailJS(os.solicitante, subject, message, fullLink);
      }
    }
  } catch (err) {
    console.error('Falha ao criar notificação de status:', err);
  }

  res.status(200).json(updatedOS);
});

// =============================================================
// getOSStats
// =============================================================
const getOSStats = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const pendingCount = await OS.countDocuments({
    status: 'Pendente Financeiro',
    type: { $not: /\[Ciência\]/ }
  });

  const approvedLast30Days = await OS.countDocuments({
    status: 'Aprovada',
    updatedAt: { $gte: thirtyDaysAgo },
  });

  const reprovedLast30Days = await OS.countDocuments({
    status: 'Reprovada',
    updatedAt: { $gte: thirtyDaysAgo },
  });

  res.status(200).json({
    pendingCount,
    approvedLast30Days,
    reprovedLast30Days,
  });
});

// =============================================================
// getOSById
// =============================================================
const getOSById = asyncHandler(async (req, res) => {
  const os = await OS.findById(req.params.id)
    .populate('solicitante', 'name email sector position')
    .populate('aprovador', 'name email position')
    .populate('executor', 'name email position');

  if (!os) {
    res.status(404);
    throw new Error('OS não encontrada.');
  }

  res.json(os);
});

// =============================================================
// proxyOsFile
// =============================================================
const proxyOsFile = asyncHandler(async (req, res) => {
  try {
    const { url: fileUrl } = req.query;
    if (!fileUrl) {
      return res.status(400).send('URL do arquivo é obrigatória.');
    }

    const contentType = mime.lookup(fileUrl) || 'application/octet-stream';
    console.log(`Proxying file: ${fileUrl} with Content-Type: ${contentType}`);

    const response = await axios({
      method: 'GET',
      url: fileUrl,
      responseType: 'stream',
    });

    res.setHeader('Content-Type', contentType);
    const filename = path.basename(new URL(fileUrl).pathname);
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);

    response.data.pipe(res);
  } catch (error) {
    if (error.response) {
      console.error('Erro no proxy - Resposta do Axios:', error.response.status, error.response.statusText);
    } else if (error.request) {
      console.error('Erro no proxy - Sem resposta do Axios:', error.request);
    } else {
      console.error('Erro no proxy - Configuração Axios:', error.message);
    }
    res.status(500).send('Erro ao buscar o arquivo.');
  }
});

// =============================================================
// getHistoryOSs
// =============================================================
const getHistoryOSs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const skip = (page - 1) * limit;

  const query = { status: { $in: ['Aprovada', 'Reprovada', 'Finalizada', 'Arquivada'] } };
  const totalItems = await OS.countDocuments(query);

  const historyList = await OS.find(query)
    .populate('solicitante', 'name email sector')
    .populate('aprovador', 'name email')
    .sort({ updatedAt: -1 })
    .limit(limit)
    .skip(skip);

  res.status(200).json({
    historyList,
    currentPage: page,
    totalPages: Math.ceil(totalItems / limit),
  });
});

// =============================================================
// acknowledgeOS
// =============================================================
const acknowledgeOS = asyncHandler(async (req, res) => {
  const osId = req.params.id;
  const os = await OS.findById(osId).populate('solicitante', 'name email');

  if (!os) {
    res.status(404);
    throw new Error('OS não encontrada.');
  }

  if (os.status !== 'Aguardando Ciência' || !os.type.includes('[Ciência]')) {
    res.status(400);
    throw new Error('Esta OS não está aguardando ciência ou não é do tipo Ciência.');
  }

  os.status = 'Finalizada';
  os.aprovador = req.user._id;

  const updatedOS = await os.save();

  try {
    if (os.solicitante) {
      const link = `/os/${updatedOS._id}`;
      const message = `Sua OS de ciência "${updatedOS.title}" foi confirmada.`;
      const frontendUrl = process.env.FRONTEND_URL || 'https://sistema-os-app.vercel.app';
      const fullLink = `${frontendUrl}${link}`;

      await Notification.create({
        user: updatedOS.solicitante._id,
        message,
        link,
      });

      if (os.solicitante.email) {
        const subject = `Atualização da OS: ${updatedOS.title} foi Confirmada`;
        sendNotificationEmailJS(os.solicitante, subject, message, fullLink);
      }
    }
  } catch (err) {
    console.error('Falha ao criar notificação de ciência:', err);
  }

  res.status(200).json(updatedOS);
});

// =============================================================
// EXPORTS
// =============================================================
module.exports = {
  createOS,
  getOSs,
  updateOSStatus,
  getOSById,
  proxyOsFile,
  getHistoryOSs,
  getOSStats,
  acknowledgeOS,
};
