---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2207行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L49 **export** fn `def`
- L93 fn `ownHas`
- L102 fn `turnGrants`
- L112 fn `baseDef`
- L139 fn `creatureIfMet`
- L151 fn `asTamaseed`
- L159 fn `withGodLinks`
- L180 **export** fn `godLinkKinds`
- L187 **export** fn `psychicBackDef`
- L198 fn `asSoul`
- L206 fn `withSouls`
- L226 fn `withSurvivors`
- L242 **export** fn `forbiddenDef`
- L266 **export** fn `isIgnored`
- L276 **export** fn `battleCards`
- L282 **export** fn `battleAndFields`
- L287 **export** fn `castleShields`
- L294 **export** fn `isFortified`
- L298 **export** fn `isCastleDef`
- L303 **export** fn `canSummonFromZone`
- L313 **export** fn `canChargeCard`
- L321 **export** fn `graveManaLocked`
- L327 **export** fn `zoneSummonSource`
- L347 fn `shieldCopyDef`
- L355 fn `hyperDef`
- L372 **export** fn `hyperizeCandidates`
- L390 **export** fn `manaHasAllCivs`
- L403 fn `payCivs`
- L410 fn `hasRace`
- L414 **export** fn `matchFilter`
- L424 **export** fn `matchTwinSpellSide`
- L433 fn `matchFilterImpl`
- L613 **export** fn `canTapAbility`
- L623 **export** fn `tapAbilitySources`
- L631 **export** fn `gearsOn`
- L636 **export** fn `matchFace`
- L662 **export** interface `ActiveStatic`
- L669 **export** fn `activeStatics`
- L673 fn `activeStaticsImpl`
- L696 **export** fn `abilitiesIgnored`
- L706 fn `faceUpShieldsIgnored`
- L710 fn `turnIgnored`
- L724 fn `permanentIgnores`
- L735 **export** fn `spellEffectsIgnored`
- L742 fn `namedIgnored`
- L751 **export** fn `cardLabel`
- L768 **export** fn `shieldTriggerIgnored`
- L785 **export** fn `shieldTriggerLocked`
- L793 fn `ownerMatches`
- L797 fn `appliesToCreature`
- L807 fn `mergeKeywords`
- L826 **export** fn `keywords`
- L830 fn `keywordsImpl`
- L857 **export** fn `withoutAttackLocks`
- L863 **export** fn `ignoresAttackLocks`
- L867 **export** fn `power`
- L871 fn `powerImpl`
- L894 **export** fn `foeCutCandidates`
- L898 **export** fn `breakerCount`
- L918 fn `justDiving`
- L925 **export** fn `isUntargetable`
- L940 **export** fn `cannotBeAttacked`
- L946 **export** fn `oncePerTurnCostMods`
- L967 **export** fn `effectiveCost`
- L975 fn `effectiveCostImpl`
- L1072 fn `civFloor`
- L1077 **export** fn `evolveCount`
- L1082 fn `bestEvolveTotal`
- L1089 **export** fn `tapDiscount`
- L1095 **export** fn `usesHyperEnergy`
- L1107 **export** fn `sasageruCandidates`
- L1119 **export** fn `minimalSacrifice`
- L1134 **export** fn `playLimitReached`
- L1149 **export** fn `isAura`
- L1153 **export** fn `isCrossGear`
- L1158 **export** fn `isGrCard`
- L1163 **export** fn `canCross`
- L1173 **export** fn `cannotLeaveNow`
- L1184 **export** fn `cannotLose`
- L1194 **export** fn `handProtected`
- L1199 **export** fn `forcedAttackers`
- L1205 **export** fn `entryBlocked`
- L1223 **export** fn `useBlocked`
- L1243 **export** fn `freeCross`
- L1248 **export** fn `crossCost`
- L1260 **export** fn `crossPayment`
- L1270 **export** fn `playRestriction`
- L1316 **export** fn `isSummoningSick`
- L1325 **export** fn `canAttackWith`
- L1329 fn `canAttackWithImpl`
- L1352 **export** fn `attackTargets`
- L1361 fn `attackTargetsImpl`
- L1424 **export** fn `blockersFor`
- L1456 fn `wantsPermanent`
- L1460 **export** fn `targetCandidates`
- L1492 **export** fn `faceUpShieldCards`
- L1496 **export** fn `countQuantity`
- L1535 **export** fn `evalCondition`
- L1797 fn `simpleSpec`
- L1802 **export** fn `multiEvolveSpec`
- L1807 **export** fn `evolveSourceCandidates`
- L1825 fn `slotsMatch`
- L1831 **export** fn `validEvolveSources`
- L1843 **export** fn `defaultEvolveSources`
- L1871 **export** fn `evolutionBases`
- L1893 fn `matchesEvolvesFrom`
- L1902 **export** fn `canBeEvolutionSource`
- L1916 **export** fn `choosePayment`
- L1924 **export** fn `untappedPaySources`
- L1932 **export** fn `manaNumber`
- L1938 **export** fn `payMana`
- L1993 fn `assignCivs`
- L2011 **export** fn `altCost`
- L2022 fn `altCostBase`
- L2049 **export** fn `altPayment`
- L2056 fn `spellUnpayable`
- L2060 **export** fn `altPlaysOf`
- L2077 **export** fn `altUsable`
- L2093 **export** fn `canPlayAlt`
- L2101 **export** fn `fushigiCandidates`
- L2105 **export** fn `canPlay`
- L2109 fn `canPlayImpl`
- L2130 **export** fn `untappedManaCount`
- L2135 **export** fn `resolvingSpells`
- L2142 **export** fn `handCards`
- L2149 **export** fn `zoneList`
- L2153 **export** fn `isIdle`
- L2157 **export** fn `instancesIn`
- L2162 **export** fn `swapOf`
- L2171 **export** fn `attackSwapCandidates`
- L2203 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1537 · and:1539 · or:1541 · compare:1543 · attackedThisTurn:1548 · linkedWith:1550 · extraTurnNow:1556 · selfIsEvolution:1558 · summonedThisTurn:1564 · otherBrokeThisTurn:1566 · castThisTurn:1568 · turnTally:1570 · chosenDistinctNames:1588 · didNot:1592 · leftBattleThisTurn:1594 · shieldLeftThisTurn:1596 · gravePutThisTurn:1598 · enteredFreeThisTurn:1600 · nthAttackThisTurn:1602 · enteredNamedThisTurn:1604 · firstAttackThisTurn:1606 · crossed:1608 · entry:1612 · godLinked:1621 · shieldForce:1623 · selfPower:1627 · paidWithRace:1632 · hadUnderCost:1634 · godLinkCount:1636 · selfMatches:1638 · attackingPlayer:1640 · shieldAddedThisTurn:1642 · discardedThisTurn:1644 · destroyedThisTurn:1646 · attackingCreature:1648 · abareAttack:1650 · firstOwnDestroyed:1654 · selfAttacking:1656 · civsInBattle:1658 · hostAlsoGear:1670 · otherEquipped:1674 · firstOfName:1676 · gearAttached:1678 · ownPowerLargest:1682 · underHas:1686 · chosenLostBattle:1688 · leftTapped:1690 · manaMoreThanFoe:1692 · soulKinds:1694 · chosenTotalCost:1696 · otherAwokeThisTurn:1698 · goingSecond:1700 · enteredLastOwnTurn:1702 · leftByFoeEffect:1704 · ownFirstTurn:1706 · sameNameCount:1708 · battleWinsThisTurn:1712 · brokeThisAttack:1714 · brokeShieldThisTurn:1716 · selfTapped:1718 · wonBattleThisTurn:1721 · selfEnteredThisTurn:1723 · attackedWithPower:1725 · subjectEnteredFree:1729 · enteredThisTurn:1731 · hasAura:1735 · olCrossed:1739 · underCount:1743 · opponentTurn:1745 · inExtraTurn:1747 · selfUnattackedThisTurn:1749 · firstAttackOnMe:1751 · shieldsBrokenThisTurn:1753 · playedFreeThisTurn:1755 · enteredByRevolution:1759 · usedThisTurn:1761 · chosenMatches:1763 · selfEnteredByAlt:1767 · selfHyper:1769 · selfHasWeapon:1771 · selfFirstTap:1773 · selfAttackCount:1774 · selfSealed:1779 · manaPutThisTurn:1781 · selfUntappedAtStart:1783 · firstTapThisTurn:1785

