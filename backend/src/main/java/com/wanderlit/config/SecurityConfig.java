package com.wanderlit.config;

import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.security.AppleUserFormPostFilter;
import com.wanderlit.auth.security.AuthRateLimitFilter;
import com.wanderlit.auth.security.OAuth2AuthenticationFailureHandler;
import com.wanderlit.auth.security.OAuth2AuthenticationSuccessHandler;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository;
import com.wanderlit.auth.security.WanderlitAuthorizationCodeTokenResponseClient;
import com.wanderlit.auth.security.WanderlitClientRegistrationRepository;
import com.wanderlit.auth.security.WanderlitOAuth2AuthorizationRequestResolver;
import com.wanderlit.auth.security.WanderlitOidcUserService;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestRedirectFilter;
import org.springframework.security.oauth2.client.web.OAuth2LoginAuthenticationFilter;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.CsrfTokenRequestHandler;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.util.StringUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final AuthProvidersProperties authProperties;
    private final boolean secureCookie;

    public SecurityConfig(
        AuthProvidersProperties authProperties,
        @Value("${server.servlet.session.cookie.secure:false}") boolean secureCookie
    ) {
        this.authProperties = authProperties;
        this.secureCookie = secureCookie;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SessionAuthenticationStrategy sessionAuthenticationStrategy() {
        return new ChangeSessionIdAuthenticationStrategy();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        WanderlitClientRegistrationRepository clientRegistrationRepository,
        WanderlitOAuth2AuthorizationRequestResolver authorizationRequestResolver,
        StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository,
        WanderlitAuthorizationCodeTokenResponseClient tokenResponseClient,
        WanderlitOidcUserService oidcUserService,
        OAuth2AuthenticationSuccessHandler oAuth2SuccessHandler,
        OAuth2AuthenticationFailureHandler oAuth2FailureHandler,
        AppleUserFormPostFilter appleUserFormPostFilter,
        AuthRateLimitFilter authRateLimitFilter
    ) throws Exception {

        CookieCsrfTokenRepository csrfTokenRepository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfTokenRepository.setCookiePath("/");
        csrfTokenRepository.setCookieCustomizer(cookie -> cookie.secure(secureCookie).sameSite("Lax"));

        AuthenticationEntryPoint apiUnauthorizedEntryPoint = (request, response, authException) -> {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                "{\"error\":\"unauthorized\",\"message\":\"Authentication is required.\",\"status\":401}"
            );
        };

        AccessDeniedHandler apiAccessDeniedHandler = (request, response, accessDeniedException) -> {
            response.setStatus(HttpStatus.FORBIDDEN.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                "{\"error\":\"forbidden\",\"message\":\"Access denied or invalid CSRF token.\",\"status\":403}"
            );
        };

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf
                .csrfTokenRepository(csrfTokenRepository)
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
                // Apple response_mode=form_post executes a cross-site POST verified via OAuth2 state
                .ignoringRequestMatchers("/login/oauth2/code/apple")
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                .sessionFixation(fixation -> fixation.changeSessionId())
            )
            .securityContext(ctx -> ctx.securityContextRepository(securityContextRepository()))
            .exceptionHandling(ex -> ex
                .defaultAuthenticationEntryPointFor(
                    apiUnauthorizedEntryPoint,
                    request -> request.getRequestURI() != null && request.getRequestURI().startsWith("/api/")
                )
                .defaultAccessDeniedHandlerFor(
                    apiAccessDeniedHandler,
                    request -> request.getRequestURI() != null && request.getRequestURI().startsWith("/api/")
                )
            )
            .authorizeHttpRequests(auth -> auth
                .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                .requestMatchers(
                    "/api/health",
                    "/api/auth/csrf",
                    "/api/auth/providers",
                    "/api/auth/register",
                    "/api/auth/login",
                    "/api/auth/admin/register",
                    "/api/auth/admin/login",
                    "/api/auth/oauth/prepare-signup",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password",
                    "/api/auth/verify-email",
                    "/api/policies/current",
                    "/api/policies/terms",
                    "/api/policies/privacy",
                    "/api/db-health",
                    "/oauth2/**",
                    "/login/oauth2/**"
                ).permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/author/**").hasAnyRole("AUTHOR", "ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2Login(oauth2 -> oauth2
                .clientRegistrationRepository(clientRegistrationRepository)
                .authorizationEndpoint(authorization -> authorization
                    .authorizationRequestResolver(authorizationRequestResolver)
                    .authorizationRequestRepository(authorizationRequestRepository)
                )
                .tokenEndpoint(token -> token
                    .accessTokenResponseClient(tokenResponseClient)
                )
                .userInfoEndpoint(userInfo -> userInfo
                    .oidcUserService(oidcUserService)
                )
                .successHandler(oAuth2SuccessHandler)
                .failureHandler(oAuth2FailureHandler)
            )
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .invalidateHttpSession(true)
                .clearAuthentication(true)
                .deleteCookies("WANDERLIT_SESSION", "XSRF-TOKEN")
                .logoutSuccessHandler((request, response, authentication) -> {
                    response.setStatus(HttpStatus.OK.value());
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    response.getWriter().write("{\"loggedOut\":true}");
                })
            )
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())
            .addFilterBefore(authRateLimitFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(
                new UnconfiguredOAuth2ProviderFilter(clientRegistrationRepository, authProperties),
                OAuth2AuthorizationRequestRedirectFilter.class
            )
            .addFilterBefore(appleUserFormPostFilter, OAuth2LoginAuthenticationFilter.class)
            .addFilterAfter(new CsrfCookieFilter(), UsernamePasswordAuthenticationFilter.class);
           
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(authProperties.getFrontendUrl()));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-XSRF-TOKEN"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private static final class SpaCsrfTokenRequestHandler implements CsrfTokenRequestHandler {
        private final CsrfTokenRequestHandler plain = new CsrfTokenRequestAttributeHandler();
        private final CsrfTokenRequestHandler xor = new XorCsrfTokenRequestAttributeHandler();

        @Override
        public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            Supplier<CsrfToken> csrfToken
        ) {
            this.xor.handle(request, response, csrfToken);
            csrfToken.get();
        }

        @Override
        public String resolveCsrfTokenValue(HttpServletRequest request, CsrfToken csrfToken) {
            String headerValue = request.getHeader(csrfToken.getHeaderName());
            if (StringUtils.hasText(headerValue)) {
                // Accept both the XOR-masked token returned by GET /api/auth/csrf and the raw XSRF-TOKEN cookie value.
                String decoded = this.xor.resolveCsrfTokenValue(request, csrfToken);
                return decoded != null ? decoded : this.plain.resolveCsrfTokenValue(request, csrfToken);
            }
            return this.xor.resolveCsrfTokenValue(request, csrfToken);
        }
    }

    private static final class CsrfCookieFilter extends OncePerRequestFilter {
        @Override
        protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
        ) throws ServletException, IOException {
            CsrfToken csrfToken = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
            if (csrfToken != null) {
                csrfToken.getToken();
            }
            filterChain.doFilter(request, response);
        }
    }

    private static final class UnconfiguredOAuth2ProviderFilter extends OncePerRequestFilter {
        private static final String AUTH_PREFIX = "/oauth2/authorization/";
        private final WanderlitClientRegistrationRepository registrationRepository;
        private final AuthProvidersProperties authProperties;

        private UnconfiguredOAuth2ProviderFilter(
            WanderlitClientRegistrationRepository registrationRepository,
            AuthProvidersProperties authProperties
        ) {
            this.registrationRepository = registrationRepository;
            this.authProperties = authProperties;
        }

        @Override
        protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
        ) throws ServletException, IOException {
            String uri = request.getRequestURI();
            if ("GET".equalsIgnoreCase(request.getMethod()) && uri != null && uri.startsWith(AUTH_PREFIX)) {
                String regId = uri.substring(AUTH_PREFIX.length());
                int slashIdx = regId.indexOf('/');
                if (slashIdx >= 0) {
                    regId = regId.substring(0, slashIdx);
                }
                Optional<AuthProvider> providerOpt = AuthProvider.fromRegistrationId(regId);
                if (providerOpt.isPresent() && !registrationRepository.isProviderConfigured(providerOpt.get())) {
                    String frontend = authProperties.getFrontendUrl();
                    if (frontend == null || frontend.isBlank()) {
                        frontend = "http://localhost:5173";
                    } else if (frontend.endsWith("/")) {
                        frontend = frontend.substring(0, frontend.length() - 1);
                    }
                    String target = frontend
                        + "/login?authError=provider_not_configured&provider="
                        + URLEncoder.encode(providerOpt.get().getRegistrationId(), StandardCharsets.UTF_8);
                    response.sendRedirect(target);
                    return;
                }
            }
            filterChain.doFilter(request, response);
        }
    }
}
