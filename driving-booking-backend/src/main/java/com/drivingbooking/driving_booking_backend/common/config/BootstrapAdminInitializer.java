package com.drivingbooking.driving_booking_backend.common.config;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@EnableConfigurationProperties(BootstrapAdminProperties.class)
public class BootstrapAdminInitializer implements ApplicationRunner {
    private final BootstrapAdminProperties properties;
    private final SysUserMapper sysUserMapper;
    private final PasswordEncoder passwordEncoder;

    public BootstrapAdminInitializer(
            BootstrapAdminProperties properties,
            SysUserMapper sysUserMapper,
            PasswordEncoder passwordEncoder) {
        this.properties = properties;
        this.sysUserMapper = sysUserMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!properties.isEnabled()) {
            return;
        }

        SysUserEntity user = sysUserMapper.findByUsername(properties.getUsername());
        if (user == null) {
            SysUserEntity admin = new SysUserEntity();
            admin.setUsername(properties.getUsername());
            admin.setPasswordHash(passwordEncoder.encode(properties.getPassword()));
            admin.setRoleType("admin");
            admin.setPhone(properties.getPhone());
            admin.setEmail(properties.getEmail());
            admin.setRealName(properties.getRealName());
            admin.setGender(0);
            admin.setStatus(1);
            admin.setDeletedFlag(0);
            sysUserMapper.insert(admin);
            log.info("Bootstrap admin created: username={}", properties.getUsername());
            return;
        }

        if (!"admin".equals(user.getRoleType())) {
            log.warn("Existing bootstrap username is not admin role. username={}", properties.getUsername());
            return;
        }

        sysUserMapper.updatePasswordByUsername(properties.getUsername(), passwordEncoder.encode(properties.getPassword()));
        sysUserMapper.updateStatus(user.getId(), 1);

        SysUserEntity update = new SysUserEntity();
        update.setId(user.getId());
        update.setRealName(properties.getRealName());
        update.setPhone(properties.getPhone());
        update.setEmail(properties.getEmail());
        sysUserMapper.updateProfile(update);
        log.info("Bootstrap admin refreshed: username={}", properties.getUsername());
    }
}
