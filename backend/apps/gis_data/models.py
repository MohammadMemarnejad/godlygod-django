"""PostGIS spatial foundation models (EPSG:4326 storage + explicit GiST/B-tree indexes)."""

from django.conf import settings
from django.contrib.gis.db import models as gis_models
from django.contrib.postgres.indexes import GistIndex
from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.core.models import TimeStampedModel, UUIDModel


class SpatialLayer(UUIDModel, TimeStampedModel):
    """Logical collection of spatial features sharing a geometry category."""

    class LayerType(models.TextChoices):
        POINT = "POINT", _("Point")
        LINESTRING = "LINESTRING", _("LineString")
        POLYGON = "POLYGON", _("Polygon")
        MULTIPOLYGON = "MULTIPOLYGON", _("MultiPolygon")

    name = models.CharField(_("name"), max_length=150)
    description = models.TextField(_("description"), blank=True, default="")
    layer_type = models.CharField(
        _("layer type"),
        max_length=20,
        choices=LayerType.choices,
        default=LayerType.POINT,
    )
    is_public = models.BooleanField(_("public"), default=False, db_index=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="spatial_layers",
        verbose_name=_("created by"),
    )

    class Meta:
        verbose_name = _("spatial layer")
        verbose_name_plural = _("spatial layers")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} ({self.layer_type})"


class SpatialFeature(UUIDModel, TimeStampedModel):
    """Single spatial geometry stored in WGS 84 (EPSG:4326)."""

    layer = models.ForeignKey(
        SpatialLayer,
        on_delete=models.CASCADE,
        related_name="features",
        verbose_name=_("layer"),
    )
    name = models.CharField(_("name"), max_length=200, blank=True, default="")
    properties = models.JSONField(_("properties"), default=dict, blank=True)
    geom = gis_models.GeometryField(
        _("geometry"),
        srid=4326,
        spatial_index=False,
    )

    class Meta:
        verbose_name = _("spatial feature")
        verbose_name_plural = _("spatial features")
        ordering = ["-created_at"]
        indexes = [
            GistIndex(
                fields=["geom"],
                name="spatial_feat_geom_gist",
                opclasses=["gist_geometry_ops_2d"],
            ),
            models.Index(
                fields=["layer", "created_at"],
                name="spatial_feat_layer_created_idx",
            ),
        ]

    def __str__(self) -> str:
        return self.name or f"Feature {self.pk}"
