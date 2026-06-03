package com.drivingbooking.driving_booking_backend.common.security;

import com.drivingbooking.driving_booking_backend.infra.persistence.entity.SysUserEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.SysUserMapper;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final SysUserMapper sysUserMapper;

    public CustomUserDetailsService(SysUserMapper sysUserMapper) {
        this.sysUserMapper = sysUserMapper;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        SysUserEntity user = sysUserMapper.findByUsername(username);
        if (user == null || user.getDeletedFlag() != null && user.getDeletedFlag() == 1) {
            throw new UsernameNotFoundException("用户名或密码错误");
        }
        return new CustomUserPrincipal(
                user.getId(),
                user.getUsername(),
                user.getPasswordHash(),
                user.getRoleType(),
                user.getStatus());
    }

    public CustomUserPrincipal loadByUserId(Long userId) {
        SysUserEntity user = sysUserMapper.findById(userId);
        if (user == null || user.getDeletedFlag() != null && user.getDeletedFlag() == 1) {
            return null;
        }
        return new CustomUserPrincipal(
                user.getId(),
                user.getUsername(),
                user.getPasswordHash(),
                user.getRoleType(),
                user.getStatus());
    }
}
