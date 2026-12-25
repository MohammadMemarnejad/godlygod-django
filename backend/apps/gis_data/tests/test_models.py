"""Tests for PostGIS SpatialLayer and SpatialFeature foundation models."""

import uuid

import pytest
from django.contrib.auth import get_user_model
from django.contrib.gis.db.models.functions import Area, Transform
from django.contrib.gis.geos import Point, Polygon
from django.db import connection

from apps.gis_data.models import SpatialFeature, SpatialLayer

User = get_user_model()


@pytest.mark.django_db
def test_spatial_layer_and_feature_uuid_translations_and_srid():
    owner = User.objects.create_user(email="gis@example.com", password="StrongPassword!123")
    layer = SpatialLayer.objects.create(
        name_fa="لایه نقاط",
        name_en="Points Layer",
        description_fa="توضیح فارسی",
        description_en="English description",
        layer_type=SpatialLayer.LayerType.POINT,
        is_public=True,
        created_by=owner,
    )
    feature = SpatialFeature.objects.create(
        layer=layer,
        name_fa="برج آزادی",
        name_en="Azadi Tower",
        properties={"category": "landmark"},
        geom=Point(51.3380, 35.6997, srid=4326),
    )

    assert isinstance(layer.pk, uuid.UUID)
    assert isinstance(feature.pk, uuid.UUID)
    assert layer.name_fa == "لایه نقاط"
    assert layer.name_en == "Points Layer"
    assert feature.name_fa == "برج آزادی"
    assert feature.name_en == "Azadi Tower"
    assert feature.geom.srid == 4326
    assert feature.properties == {"category": "landmark"}


@pytest.mark.django_db
def test_metric_area_via_st_transform_3857():
    layer = SpatialLayer.objects.create(
        name_en="Polygons",
        layer_type=SpatialLayer.LayerType.POLYGON,
    )
    square = Polygon(
        ((51.30, 35.70), (51.31, 35.70), (51.31, 35.71), (51.30, 35.71), (51.30, 35.70)),
        srid=4326,
    )
    feature = SpatialFeature.objects.create(layer=layer, name_en="Test Area", geom=square)

    annotated = SpatialFeature.objects.annotate(area_m2=Area(Transform("geom", 3857))).get(
        pk=feature.pk
    )
    # Approx 1.1 km x 1.1 km projected in EPSG:3857 (> 1,000,000 m^2)
    assert annotated.area_m2.sq_m > 1_000_000


@pytest.mark.django_db
def test_postgis_gist_and_composite_btree_indexes_exist():
    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT i.relname, am.amname, op.opcname
            FROM pg_class t
            JOIN pg_index ix ON t.oid = ix.indrelid
            JOIN pg_class i ON i.oid = ix.indexrelid
            JOIN pg_am am ON am.oid = i.relam
            JOIN pg_opclass op ON op.oid = ix.indclass[0]
            WHERE t.relname = %s
            """,
            [SpatialFeature._meta.db_table],
        )
        indexes = {name: (amname, opcname) for name, amname, opcname in cursor.fetchall()}

    assert indexes["spatial_feat_geom_gist"] == ("gist", "gist_geometry_ops_2d")
    assert indexes["spatial_feat_layer_created_idx"][0] == "btree"
