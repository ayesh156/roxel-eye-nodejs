import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { CryptoService } from '../src/security/crypto.service';

const prisma = new PrismaClient();

/**
 * Idempotent seed script for /system operations.
 * Encrypts all sensitive fields through CryptoService (AES-256-GCM) so MySQL
 * stores only `enc:v1:...` ciphertexts and neutral redacted placeholders from day one.
 */
async function main() {
  CryptoService.assertConfigured();

  // 1. Seed sample operators (1 SUPER_ADMIN, 1 OPERATOR)
  const adminEmail = 'ayesh@serendiajourneys.lk';
  const operatorEmail = 'kavindi@serendiajourneys.lk';

  const adminUser = await prisma.systemUser.upsert({
    where: { email: adminEmail },
    update: {
      fullNameEnc: CryptoService.encryptField('Ayesh Wickramasinghe'),
      role: 'SUPER_ADMIN',
      isActive: true,
    },
    create: {
      email: adminEmail,
      emailHash: CryptoService.computeBlindIndex(adminEmail),
      fullNameEnc: CryptoService.encryptField('Ayesh Wickramasinghe'),
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  const operatorUser = await prisma.systemUser.upsert({
    where: { email: operatorEmail },
    update: {
      fullNameEnc: CryptoService.encryptField('Kavindi Perera'),
      role: 'OPERATOR',
      isActive: true,
    },
    create: {
      email: operatorEmail,
      emailHash: CryptoService.computeBlindIndex(operatorEmail),
      fullNameEnc: CryptoService.encryptField('Kavindi Perera'),
      role: 'OPERATOR',
      isActive: true,
    },
  });

  // 2. Seed 3 sample devices (1 APPROVED demo workstation, 1 PENDING mobile, 1 REVOKED legacy)
  const approvedTokenHash = CryptoService.hashDeviceToken('seed-demo-approved-workstation-token');
  const pendingTokenHash = CryptoService.hashDeviceToken('seed-demo-pending-iphone-token');
  const revokedTokenHash = CryptoService.hashDeviceToken('seed-demo-revoked-laptop-token');

  const approvedDevice = await prisma.authorizedDevice.upsert({
    where: { tokenHash: approvedTokenHash },
    update: {},
    create: {
      userId: adminUser.id,
      deviceName: 'Colombo Desk — Primary Workstation (Seed)',
      tokenHash: approvedTokenHash,
      approvalCode: 'DEV-1001',
      status: 'APPROVED',
      browser: 'Chrome 132',
      os: 'Windows 11',
      deviceType: 'desktop',
      lastIp: '[ENCRYPTED]',
      lastIpEnc: CryptoService.encryptField('127.0.0.1'),
      userAgentHash: CryptoService.hashDeviceToken('seed-ua-win11-chrome'),
      fingerprintSummary: 'Seeded reference workstation',
      approvedById: adminUser.id,
      approvedAt: new Date(),
      lastSeenAt: new Date(),
    },
  });

  const pendingDevice = await prisma.authorizedDevice.upsert({
    where: { tokenHash: pendingTokenHash },
    update: {},
    create: {
      userId: operatorUser.id,
      deviceName: 'Kavindi iPhone 16 Pro (Field)',
      tokenHash: pendingTokenHash,
      approvalCode: 'DEV-4821',
      status: 'PENDING',
      browser: 'Safari Mobile 18',
      os: 'iOS 18',
      deviceType: 'mobile',
      lastIp: '[ENCRYPTED]',
      lastIpEnc: CryptoService.encryptField('112.134.88.19'),
      userAgentHash: CryptoService.hashDeviceToken('seed-ua-ios18-safari'),
      fingerprintSummary: 'Mobile field device awaiting approval',
      lastSeenAt: new Date(),
    },
  });

  await prisma.authorizedDevice.upsert({
    where: { tokenHash: revokedTokenHash },
    update: {},
    create: {
      userId: operatorUser.id,
      deviceName: 'Legacy Airport Kiosk Laptop',
      tokenHash: revokedTokenHash,
      approvalCode: 'DEV-0912',
      status: 'REVOKED',
      browser: 'Edge 120',
      os: 'Windows 10',
      deviceType: 'desktop',
      lastIp: '[ENCRYPTED]',
      lastIpEnc: CryptoService.encryptField('103.21.164.40'),
      userAgentHash: CryptoService.hashDeviceToken('seed-ua-win10-edge'),
      fingerprintSummary: 'Decommissioned desk terminal',
      revokedAt: new Date(Date.now() - 86400000 * 14),
      lastSeenAt: new Date(Date.now() - 86400000 * 14),
    },
  });

  // 3. Seed 5 sample encrypted Sri Lanka luxury travel records (zero plaintext in MySQL)
  const sampleRecords = [
    {
      opaqueKey: 'opaque:seed-srj-101',
      referenceCode: 'SRJ-2026-101',
      clientName: 'Eleanor & Julian Vance',
      email: 'eleanor.vance@example.co.uk',
      phone: '+44 7700 900412',
      passportOrId: 'GBR-549201834',
      itineraryNotes:
        'Private sunrise climb at Sigiriya Lion Rock with resident archaeologist, followed by sunset catamaran on Kandalama Lake. Vegetarian tasting menu arranged.',
      destinationSummary: 'Sigiriya · Kandalama · Polonnaruwa',
      totalAmountUsd: 6850,
      advancePaidUsd: 2740,
      status: 'CONFIRMED',
    },
    {
      opaqueKey: 'opaque:seed-srj-102',
      referenceCode: 'SRJ-2026-102',
      clientName: 'Dr. Kenji Takahashi',
      email: 'k.takahashi@example.jp',
      phone: '+81 90 4821 3390',
      passportOrId: 'JPN-TK8821049',
      itineraryNotes:
        'Kandy Temple of the Sacred Tooth Relic private evening blessing, Peradeniya botanical walk, and chauffeur transfer to Ceylon Tea Trails.',
      destinationSummary: 'Kandy · Hatton Tea Country',
      totalAmountUsd: 5400,
      advancePaidUsd: 5400,
      status: 'PAID_IN_FULL',
    },
    {
      opaqueKey: 'opaque:seed-srj-103',
      referenceCode: 'SRJ-2026-103',
      clientName: 'Sophia Lindqvist',
      email: 'sophia.lindqvist@example.se',
      phone: '+46 70 123 4598',
      passportOrId: 'SWE-90341287',
      itineraryNotes:
        'First-class observation carriage from Kandy to Ella, Nine Arches dawn photography session, and private ridge bungalow check-in.',
      destinationSummary: 'Ella · Haputale Ridge',
      totalAmountUsd: 4200,
      advancePaidUsd: 1680,
      status: 'CONFIRMED',
    },
    {
      opaqueKey: 'opaque:seed-srj-104',
      referenceCode: 'SRJ-2026-104',
      clientName: 'Marcus & Claire Beaumont',
      email: 'm.beaumont@example.fr',
      phone: '+33 6 44 89 12 07',
      passportOrId: 'FRA-22AB98412',
      itineraryNotes:
        'Four private dawn leopard safaris in Yala Block 1 & Block 5 with senior naturalist tracker; bush dinner under the stars.',
      destinationSummary: 'Yala National Park · Tissamaharama',
      totalAmountUsd: 7900,
      advancePaidUsd: 3160,
      status: 'IN_PROGRESS',
    },
    {
      opaqueKey: 'opaque:seed-srj-105',
      referenceCode: 'SRJ-2026-105',
      clientName: 'Arjun & Meera Kapoor',
      email: 'arjun.kapoor@example.in',
      phone: '+91 98201 44519',
      passportOrId: 'IND-Z8410293',
      itineraryNotes:
        'Galle Dutch Fort heritage mansion stay, private historian rampart walk, and Mirissa blue-whale yacht charter.',
      destinationSummary: 'Galle Fort · Mirissa Coast',
      totalAmountUsd: 6100,
      advancePaidUsd: 2440,
      status: 'CONFIRMED',
    },
  ];

  for (const item of sampleRecords) {
    const refHash = CryptoService.computeBlindIndex(item.referenceCode);
    const existing = await prisma.encryptedClientRecord.findFirst({
      where: {
        OR: [{ referenceCode: item.referenceCode }, { referenceCode: item.opaqueKey }, { referenceCodeHash: refHash }],
      },
    });
    if (!existing) {
      await prisma.encryptedClientRecord.create({
        data: {
          referenceCode: item.opaqueKey,
          referenceCodeEnc: CryptoService.encryptField(item.referenceCode),
          referenceCodeHash: refHash,
          clientNameEnc: CryptoService.encryptField(item.clientName),
          emailEnc: CryptoService.encryptField(item.email),
          emailHash: CryptoService.computeBlindIndex(item.email),
          phoneEnc: CryptoService.encryptField(item.phone),
          phoneHash: CryptoService.computeBlindIndex(item.phone),
          passportOrIdEnc: CryptoService.encryptField(item.passportOrId),
          itineraryNotesEnc: CryptoService.encryptField(item.itineraryNotes),
          destinationSummaryEnc: CryptoService.encryptField(item.destinationSummary),
          totalAmountUsdEnc: CryptoService.encryptField(String(item.totalAmountUsd)),
          advancePaidUsdEnc: CryptoService.encryptField(String(item.advancePaidUsd)),
          statusEnc: CryptoService.encryptField(item.status),
          statusHash: CryptoService.computeBlindIndex(item.status),
          destinationSummary: '[ENCRYPTED]',
          totalAmountUsd: 0,
          advancePaidUsd: 0,
          status: 'ENCRYPTED',
          encryptionVersion: 'v1',
          createdByUserId: adminUser.id,
        },
      });
    }
  }

  // 4. Seed 6 sample encrypted audit log entries if none exist yet
  const existingLogs = await prisma.systemAuditLog.count();
  if (existingLogs === 0) {
    const seedLogs = [
      {
        actorUserId: adminUser.id,
        deviceId: approvedDevice.id,
        action: 'BOOTSTRAP_INIT',
        resource: 'system',
        status: 'SUCCESS',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('127.0.0.1'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ note: 'Initial Colombo operations vault seeded' })),
      },
      {
        actorUserId: adminUser.id,
        deviceId: approvedDevice.id,
        action: 'DEVICE_APPROVED',
        resource: `device:${approvedDevice.approvalCode}`,
        status: 'SUCCESS',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('127.0.0.1'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ deviceName: approvedDevice.deviceName })),
      },
      {
        actorUserId: operatorUser.id,
        deviceId: pendingDevice.id,
        action: 'DEVICE_ACCESS_REQUESTED',
        resource: `device:${pendingDevice.approvalCode}`,
        status: 'PENDING',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('112.134.88.19'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ os: 'iOS 18', browser: 'Safari Mobile 18' })),
      },
      {
        actorUserId: adminUser.id,
        deviceId: approvedDevice.id,
        action: 'RECORD_ENCRYPTED_CREATE',
        resource: 'SRJ-2026-101',
        status: 'SUCCESS',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('127.0.0.1'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ cipher: 'AES-256-GCM', version: 'v1' })),
      },
      {
        actorUserId: adminUser.id,
        deviceId: approvedDevice.id,
        action: 'VAULT_SSR_DECRYPT_VIEW',
        resource: '/system/records',
        status: 'SUCCESS',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('127.0.0.1'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ recordCount: 5 })),
      },
      {
        actorUserId: adminUser.id,
        deviceId: approvedDevice.id,
        action: 'DEVICE_REVOKED',
        resource: 'device:DEV-0912',
        status: 'SUCCESS',
        ipAddress: '[ENCRYPTED]',
        ipAddressEnc: CryptoService.encryptField('127.0.0.1'),
        metadataJson: '{}',
        metadataJsonEnc: CryptoService.encryptField(JSON.stringify({ reason: 'Decommissioned terminal' })),
      },
    ];

    await prisma.systemAuditLog.createMany({ data: seedLogs });
  }

  console.log('[Seed] /system operators, devices, encrypted records, and audit logs are ready.');
}

main()
  .catch((err) => {
    console.error('[Seed Error]', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
