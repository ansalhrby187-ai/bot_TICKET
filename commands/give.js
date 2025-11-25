const { EmbedBuilder, PermissionFlagsBits, AttachmentBuilder } = require('discord.js');
const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'give',
    description: 'إعطاء سورس البوت كملف zip',
    async execute(message, args, client) {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ يجب أن تكون أدمن لاستخدام هذا الأمر!');
        }

        const subCommand = args[0]?.toLowerCase();

        if (subCommand === 'source') {
            const user = message.mentions.users.first();
            
            if (!user) {
                return message.reply('❌ الاستخدام: `-give source @شخص`\nمثال: `-give source @User#1234`');
            }

            // تحديث البوت تلقائي قبل إرسال السورس
            const updateEmbed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('⏳ جاري تحديث البوت أولاً...')
                .setDescription('يتم تحديث جميع الملفات للحصول على أحدث نسخة...')
                .setTimestamp();

            const updateMsg = await message.reply({ embeds: [updateEmbed] });

            try {
                const { exec } = require('child_process');
                const util = require('util');
                const execPromise = util.promisify(exec);

                // سحب أحدث النسخة من GitHub
                await execPromise('cd /home/runner/Ticket-Bot && git pull origin main');

                // تحديث npm packages
                await execPromise('cd /home/runner/Ticket-Bot && npm install');

                // إعادة تحميل الأوامر
                const fs = require('fs');
                const commandFiles = fs.readdirSync('./commands').filter(file => file.endsWith('.js'));
                
                for (const file of commandFiles) {
                    delete require.cache[require.resolve(`./commands/${file}`)];
                    const command = require(`./commands/${file}`);
                    client.commands.set(command.name, command);
                }
            } catch (error) {
                console.error('Update error:', error);
            }

            const loadingEmbed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('⏳ جاري تجهيز السورس...')
                .setDescription('الرجاء الانتظار، يتم الآن ضغط ملفات البوت...')
                .setTimestamp();

            await updateMsg.edit({ embeds: [loadingEmbed] });
            const loadingMsg = updateMsg;

            const output = fs.createWriteStream(path.join(__dirname, '..', 'bot-source.zip'));
            const archive = archiver('zip', { zlib: { level: 9 } });

            output.on('close', async () => {
                try {
                    const tipsEmbed = new EmbedBuilder()
                        .setColor('#00FFEB')
                        .setTitle('📦 سورس البوت الكامل')
                        .setDescription('**نصائح مهمة قبل الاستخدام:**\n\n' +
                            '1️⃣ قم بتثبيت Node.js v18 أو أحدث\n' +
                            '2️⃣ افتح الملف واستخرج جميع الملفات\n' +
                            '3️⃣ قم بتشغيل `npm install` في المجلد\n' +
                            '4️⃣ أنشئ ملف `.env` وضع فيه:\n```\nPirt_YT=توكن_البوت_هنا\nPREFIX=-\n```\n' +
                            '5️⃣ شغل البوت بأمر `npm start`\n' +
                            '6️⃣ استخدم `-setup` لإعداد نظام التكت\n\n' +
                            '⚠️ **تحذير:** لا تشارك التوكن مع أحد!\n' +
                            '💙 **بالتوفيق!**')
                        .setFooter({ text: 'Bot Source Code' })
                        .setTimestamp();

                    const attachment = new AttachmentBuilder(path.join(__dirname, '..', 'bot-source.zip'));

                    await user.send({ 
                        embeds: [tipsEmbed],
                        files: [attachment]
                    });

                    const successEmbed = new EmbedBuilder()
                        .setColor('#00FF00')
                        .setTitle('✅ تم إرسال السورس بنجاح!')
                        .setDescription(`تم إرسال سورس البوت الكامل إلى ${user} في الخاص مع جميع النصائح! 💙`)
                        .setTimestamp();

                    await loadingMsg.edit({ embeds: [successEmbed] });

                    setTimeout(() => {
                        fs.unlinkSync(path.join(__dirname, '..', 'bot-source.zip'));
                    }, 5000);

                } catch (error) {
                    console.error(error);
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❌ فشل إرسال السورس!')
                        .setDescription('تأكد من أن الشخص قد فتح الخاص لديه!')
                        .setTimestamp();

                    await loadingMsg.edit({ embeds: [errorEmbed] });
                }
            });

            archive.on('error', (err) => {
                throw err;
            });

            archive.pipe(output);

            const filesToExclude = ['node_modules', 'bot-source.zip', 'json.sqlite', '.env'];
            const filesToInclude = fs.readdirSync(path.join(__dirname, '..')).filter(file => 
                !filesToExclude.includes(file) && !file.startsWith('.')
            );

            filesToInclude.forEach(file => {
                const filePath = path.join(__dirname, '..', file);
                const stat = fs.statSync(filePath);
                
                if (stat.isDirectory()) {
                    archive.directory(filePath, file);
                } else {
                    archive.file(filePath, { name: file });
                }
            });

            archive.finalize();

        } else {
            return message.reply('❌ الاستخدام: `-give source @شخص`\nلإرسال سورس البوت الكامل للشخص!');
        }
    },
};
