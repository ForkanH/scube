import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Starting seed...");

    // Seed Users
    const hashedPassword = await bcrypt.hash("password123", 10);

    const users = [
        { name: "Super Admin", email: "superadmin@scube.com", role: "SUPER_ADMIN" },
        { name: "Director User", email: "director@scube.com", role: "DIRECTOR" },
        { name: "Admin User", email: "admin@scube.com", role: "ADMIN" },
        { name: "Sultan Limon", email: "employee@scube.com", role: "EMPLOYEE" },
        { name: "Client User", email: "client@scube.com", role: "CLIENT" },
    ];

    for (const user of users) {
        await prisma.user.upsert({
            where: { email: user.email },
            update: {},
            create: {
                ...user,
                password: hashedPassword,
            },
        });
    }
    console.log("✅ Users seeded");

    // Seed Projects
    const projects = [
        { id: "P001", name: "CoxTSC", location: "Cox's Bazar", status: "Active" },
        { id: "P002", name: "S CUBE Hillcrest", location: "Chittagong", status: "Active" },
        { id: "P003", name: "Mahmudabad", location: "Chittagong", status: "Active" },
        { id: "P004", name: "S CUBE Sophia", location: "Chittagong", status: "Active" },
        { id: "P005", name: "Krishna Kumari", location: "Chittagong", status: "Active" },
        { id: "P006", name: "Office", location: "Chittagong", status: "Active" },
        { id: "P007", name: "Masumia Madrasha", location: "Cox's Bazar", status: "Active" },
        { id: "P008", name: "S CUBE Islam", location: "Chittagong", status: "Active" },
    ];

    for (const project of projects) {
        await prisma.project.upsert({
            where: { id: project.id },
            update: {},
            create: project,
        });
    }
    console.log("✅ Projects seeded");

    // Seed Banks
    const banks = [
        { id: "BNK001", accountName: "Cash", accountNumber: "Cash/Cash Equivalent", bankName: "Cash" },
        { id: "BNK035", accountName: "S CUBE Design & Developments", accountNumber: "687901041703", bankName: "Pubali Bank PLC" },
        { id: "BNK064", accountName: "S CUBE", accountNumber: "1012112000000248", bankName: "UCB PLC" },
    ];

    for (const bank of banks) {
        await prisma.bank.upsert({
            where: { id: bank.id },
            update: {},
            create: bank,
        });
    }
    console.log("✅ Banks seeded");

    // Seed Categories
    const categories = [
        { id: "SUB001", categoryId: "CAT001", categoryName: "Raw Materials", subCategoryName: "Local Sand", transactionType: "DEBIT" },
        { id: "SUB002", categoryId: "CAT001", categoryName: "Raw Materials", subCategoryName: "Cement", transactionType: "DEBIT" },
        { id: "SUB009", categoryId: "CAT002", categoryName: "Labour Payment", subCategoryName: "Civil Contractor", transactionType: "DEBIT" },
        { id: "SUB068", categoryId: "CAT016", categoryName: "Revenue", subCategoryName: "S CUBE Hillcrest Flat 3A", transactionType: "CREDIT" },
    ];

    for (const cat of categories) {
        await prisma.category.upsert({
            where: { id: cat.id },
            update: {},
            create: cat,
        });
    }
    console.log("✅ Categories seeded");

    // Seed Parties
    const parties = [
        { name: "Faisal Alam", type: "Supplier" },
        { name: "Royal Cement", type: "Supplier" },
        { name: "Md. Jewel", type: "Contractor" },
        { name: "HM Steel Ltd.", type: "Supplier" },
    ];

    for (const party of parties) {
        await prisma.party.upsert({
            where: { name: party.name },
            update: {},
            create: party,
        });
    }
    console.log("✅ Parties seeded");

    // Seed Sample Transactions
    const sampleTransactions = [
        {
            rowId: "R_TEST001",
            batchId: "BCH_TEST001",
            date: new Date("2026-01-10"),
            description: "Cement Purchase",
            amount: 45500,
            type: "DEBIT",
            status: "PAID",
            voucherNo: "V-01-26-001",
            projectId: "P002",
            categoryId: "SUB002",
            bankId: "BNK035",
        },
        {
            rowId: "R_TEST002",
            batchId: "BCH_TEST002",
            date: new Date("2026-01-12"),
            description: "Flat 3A Payment",
            amount: 500000,
            type: "CREDIT",
            status: "APPROVED",
            moneyReceiptNo: "MR-01-26-01",
            projectId: "P002",
            categoryId: "SUB068",
            bankId: "BNK064",
        },
        {
            rowId: "R_TEST003",
            date: new Date("2026-01-15"),
            description: "Rebar for Sophia",
            amount: 270000,
            type: "DEBIT",
            status: "PENDING",
            projectId: "P004",
            categoryId: "SUB002",
        },
    ];

    for (const tx of sampleTransactions) {
        await prisma.transaction.create({
            data: tx,
        });
    }
    console.log("✅ Sample transactions seeded");

    console.log("🎉 Seeding complete!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
