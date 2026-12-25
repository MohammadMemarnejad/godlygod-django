"""Custom user model (UUID PK, email login, OAuth-compatible)."""

from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.core.models import TimeStampedModel, UUIDModel


class CustomUserManager(BaseUserManager["CustomUser"]):
    """Manager for CustomUser using normalized email as the unique identifier."""

    use_in_migrations = True

    def create_user(
        self,
        email: str,
        password: str | None = None,
        **extra_fields,
    ) -> "CustomUser":
        if not email or not email.strip():
            raise ValueError(_("An email address is required."))
        normalized_email = self.normalize_email(email).strip().lower()
        extra_fields.setdefault("is_active", True)
        user = self.model(email=normalized_email, **extra_fields)
        if password is not None:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(
        self,
        email: str,
        password: str | None = None,
        **extra_fields,
    ) -> "CustomUser":
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError(_("Superuser must have is_staff=True."))
        if extra_fields.get("is_superuser") is not True:
            raise ValueError(_("Superuser must have is_superuser=True."))
        if not password:
            raise ValueError(_("Superuser must have a password."))

        return self.create_user(email=email, password=password, **extra_fields)


class CustomUser(UUIDModel, TimeStampedModel, AbstractBaseUser, PermissionsMixin):
    """Primary user model supporting email/password and future OAuth (unusable password)."""

    email = models.EmailField(
        _("email address"),
        unique=True,
        max_length=254,
        db_index=True,
    )
    full_name = models.CharField(
        _("full name"),
        max_length=150,
        blank=True,
        default="",
    )
    is_active = models.BooleanField(
        _("active"),
        default=True,
        help_text=_("Designates whether this user should be treated as active."),
    )
    is_staff = models.BooleanField(
        _("staff status"),
        default=False,
        help_text=_("Designates whether the user can log into this admin site."),
    )

    objects = CustomUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    class Meta:
        verbose_name = _("user")
        verbose_name_plural = _("users")
        ordering = ["-created_at"]

    def save(self, *args, **kwargs) -> None:
        if self.email:
            self.email = self.__class__.objects.normalize_email(self.email).strip().lower()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.email
