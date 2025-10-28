// events/guildMemberAdd.js

const { PermissionsBitField, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage, registerFont } = require('canvas');
const path = require('path');

// Fontları kaydet (isteğe bağlı, daha iyi bir görünüm için)
// Projenizin kök dizininde bir 'fonts' klasörü oluşturup font dosyalarınızı oraya koyabilirsiniz.
// registerFont(path.join(__dirname, '../fonts/YourFont.ttf'), { family: 'YourFont' });

module.exports = async (client, member) => {
    if (member.user.bot) return;

    const guild = member.guild;
    const settings = client.settings.get(guild.id);

    // 1. Kayıtsız Rolü Verme
    if (settings && settings.kayıtsızRolü) {
        const role = guild.roles.cache.get(settings.kayıtsızRolü);
        if (role) {
            try {
                await member.roles.add(role);
                console.log(`[BİLGİ] Yeni üye ${member.user.tag} sunucuya katıldı ve ${role.name} rolü verildi.`);
            } catch (err) {
                console.error(`[HATA] ${member.guild.name} sunucusunda ${member.user.tag} üyesine rol verirken hata: ${err.message}`);
            }
        }
    }

    // 2. Resimli Hoş Geldin Mesajı Gönderme
    if (settings && settings.hgbbKanalID) {
        const welcomeChannel = guild.channels.cache.get(settings.hgbbKanalID);

        if (welcomeChannel && welcomeChannel.permissionsFor(client.user).has(PermissionsBitField.Flags.SendMessages)) {
            try {
                // Canvas oluştur
                const canvas = createCanvas(700, 250);
                const ctx = canvas.getContext('2d');

                // Arka planı yükle
                const background = await loadImage('https://i.imgur.com/7v3c2gH.png'); // Arka plan resminizin URL'si veya dosya yolu
                ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

                // Yazı stili
                ctx.strokeStyle = '#74037b';
                ctx.strokeRect(0, 0, canvas.width, canvas.height);

                // Hoş geldin metni
                ctx.font = '28px sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`Sunucuya hoş geldin,`, canvas.width / 2.5, canvas.height / 3.5);

                // Üye ismi
                ctx.font = '35px sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`${member.displayName}!`, canvas.width / 2.5, canvas.height / 1.8);

                // Üye sayısı
                ctx.font = '25px sans-serif';
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`Seninle birlikte ${guild.memberCount} kişiyiz!`, canvas.width / 2.5, canvas.height / 1.3);


                // Avatarı çizmek için daire oluştur
                ctx.beginPath();
                ctx.arc(125, 125, 100, 0, Math.PI * 2, true);
                ctx.closePath();
                ctx.clip();

                // Üyenin avatarını yükle ve çiz
                const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'jpg' }));
                ctx.drawImage(avatar, 25, 25, 200, 200);

                // Resmi oluştur ve gönder
                const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'welcome-image.png' });

                await welcomeChannel.send({ content: `👋 Sunucumuza hoş geldin, ${member}!`, files: [attachment] });

            } catch (e) {
                console.error(`[HATA] HG resimli mesajı gönderilirken hata oluştu: ${e}`);
            }
        }
    }
};
