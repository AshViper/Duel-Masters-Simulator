---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2301行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L438 fn `hasRace`
- L442 **export** fn `matchFilter`
- L452 **export** fn `matchTwinSpellSide`
- L461 fn `matchFilterImpl`
- L654 **export** fn `canTapAbility`
- L664 **export** fn `tapAbilitySources`
- L672 **export** fn `gearsOn`
- L677 **export** fn `matchFace`
- L703 **export** interface `ActiveStatic`
- L710 **export** fn `activeStatics`
- L714 fn `activeStaticsImpl`
- L737 **export** fn `abilitiesIgnored`
- L747 fn `faceUpShieldsIgnored`
- L751 fn `turnIgnored`
- L765 fn `permanentIgnores`
- L776 **export** fn `spellEffectsIgnored`
- L783 fn `namedIgnored`
- L792 **export** fn `cardLabel`
- L809 **export** fn `shieldTriggerIgnored`
- L826 **export** fn `shieldTriggerLocked`
- L834 fn `ownerMatches`
- L838 fn `appliesToCreature`
- L848 fn `mergeKeywords`
- L867 **export** fn `keywords`
- L871 fn `keywordsImpl`
- L898 **export** fn `withoutAttackLocks`
- L904 **export** fn `ignoresAttackLocks`
- L908 **export** fn `power`
- L914 fn `staticPower`
- L924 fn `powerImpl`
- L950 **export** fn `foeCutCandidates`
- L954 **export** fn `breakerCount`
- L974 fn `justDiving`
- L981 **export** fn `isUntargetable`
- L997 **export** fn `cannotBeAttacked`
- L1003 **export** fn `oncePerTurnCostMods`
- L1024 **export** fn `effectiveCost`
- L1032 fn `effectiveCostImpl`
- L1129 fn `civFloor`
- L1134 **export** fn `evolveCount`
- L1139 fn `bestEvolveTotal`
- L1146 **export** fn `tapDiscount`
- L1152 **export** fn `usesHyperEnergy`
- L1164 **export** fn `sasageruCandidates`
- L1176 **export** fn `minimalSacrifice`
- L1191 **export** fn `playLimitReached`
- L1206 **export** fn `isAura`
- L1210 **export** fn `isCrossGear`
- L1215 **export** fn `isGrCard`
- L1220 **export** fn `canCross`
- L1230 **export** fn `openDeckTop`
- L1235 **export** fn `cannotLeaveNow`
- L1246 **export** fn `cuteness`
- L1252 **export** fn `cannotLose`
- L1262 **export** fn `handProtected`
- L1267 **export** fn `forcedAttackers`
- L1273 **export** const `sharesGraveSpellCiv`
- L1281 **export** fn `entryBlocked`
- L1301 **export** fn `useBlocked`
- L1321 **export** fn `freeCross`
- L1326 **export** fn `crossCost`
- L1339 **export** fn `crossPayment`
- L1349 **export** fn `playRestriction`
- L1398 **export** fn `isSummoningSick`
- L1407 **export** fn `canAttackWith`
- L1411 fn `canAttackWithImpl`
- L1434 **export** fn `attackTargets`
- L1443 fn `attackTargetsImpl`
- L1506 **export** fn `blockersFor`
- L1539 fn `wantsPermanent`
- L1543 **export** fn `targetCandidates`
- L1575 **export** fn `faceUpShieldCards`
- L1579 **export** fn `countQuantity`
- L1619 **export** fn `evalCondition`
- L1890 fn `simpleSpec`
- L1895 **export** fn `multiEvolveSpec`
- L1900 **export** fn `evolveSourceCandidates`
- L1918 fn `slotsMatch`
- L1924 **export** fn `validEvolveSources`
- L1936 **export** fn `defaultEvolveSources`
- L1964 **export** fn `evolutionBases`
- L1986 fn `matchesEvolvesFrom`
- L1995 **export** fn `canBeEvolutionSource`
- L2009 **export** fn `choosePayment`
- L2017 **export** fn `untappedPaySources`
- L2025 **export** fn `manaNumber`
- L2031 **export** fn `payMana`
- L2087 fn `assignCivs`
- L2105 **export** fn `altCost`
- L2116 fn `altCostBase`
- L2143 **export** fn `altPayment`
- L2150 fn `spellUnpayable`
- L2154 **export** fn `altPlaysOf`
- L2171 **export** fn `altUsable`
- L2187 **export** fn `canPlayAlt`
- L2195 **export** fn `fushigiCandidates`
- L2199 **export** fn `canPlay`
- L2203 fn `canPlayImpl`
- L2224 **export** fn `untappedManaCount`
- L2229 **export** fn `resolvingSpells`
- L2236 **export** fn `handCards`
- L2243 **export** fn `zoneList`
- L2247 **export** fn `isIdle`
- L2251 **export** fn `instancesIn`
- L2256 **export** fn `swapOf`
- L2265 **export** fn `attackSwapCandidates`
- L2297 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1621 · and:1623 · or:1625 · compare:1627 · enteredRaceThisTurn:1634 · attackedThisTurn:1636 · linkedWith:1638 · extraTurnNow:1644 · selfIsEvolution:1646 · summonedThisTurn:1652 · otherBrokeThisTurn:1654 · castThisTurn:1656 · turnTally:1658 · chosenDistinctNames:1676 · didNot:1680 · leftBattleThisTurn:1682 · shieldLeftThisTurn:1684 · gravePutThisTurn:1686 · enteredFreeThisTurn:1688 · nthAttackThisTurn:1690 · enteredNamedThisTurn:1692 · firstAttackThisTurn:1694 · crossed:1696 · entry:1700 · godLinked:1709 · shieldForce:1711 · selfPower:1715 · paidWithRace:1720 · hadUnderCost:1722 · godLinkCount:1724 · selfMatches:1726 · attackingPlayer:1728 · shieldAddedThisTurn:1730 · discardedThisTurn:1732 · destroyedThisTurn:1734 · attackingCreature:1736 · abareAttack:1738 · firstOwnDestroyed:1742 · selfAttacking:1744 · civsInBattle:1746 · hostAlsoGear:1758 · otherEquipped:1762 · firstOfName:1764 · gearAttached:1766 · ownPowerLargest:1770 · underHas:1774 · chosenLostBattle:1776 · leftTapped:1778 · manaMoreThanFoe:1780 · soulKinds:1782 · chosenTotalCost:1784 · otherAwokeThisTurn:1786 · goingSecond:1788 · enteredLastOwnTurn:1790 · leftByFoeEffect:1792 · ownFirstTurn:1794 · sameNameCount:1796 · battleWinsThisTurn:1800 · brokeThisAttack:1802 · brokeShieldThisTurn:1804 · selfTapped:1806 · wonBattleThisTurn:1809 · selfEnteredThisTurn:1811 · attackedWithPower:1813 · subjectEnteredFree:1817 · enteredThisTurn:1822 · hasAura:1826 · olCrossed:1830 · underCount:1834 · opponentTurn:1836 · inExtraTurn:1838 · selfUnattackedThisTurn:1840 · firstAttackOnMe:1842 · shieldsBrokenThisTurn:1844 · playedFreeThisTurn:1846 · enteredByRevolution:1850 · usedThisTurn:1852 · chosenMatches:1854 · selfEnteredByAlt:1859 · selfHyper:1862 · selfHasWeapon:1864 · selfFirstTap:1866 · selfAttackCount:1867 · selfSealed:1872 · manaPutThisTurn:1874 · selfUntappedAtStart:1876 · firstTapThisTurn:1878

